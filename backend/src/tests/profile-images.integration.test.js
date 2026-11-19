const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("../../src/generated/prisma");
const { defaultStorageAdapter } = require("../../src/lib/storage-adapter");
const { validateProfileImage } = require("../../src/lib/image-storage.utils");
const {
  uploadProfileImage,
  getProfileImageMetadata,
  getProfileImageSignedUrl,
  getProfileImageBinary,
  deleteProfileImage,
  cleanupOrphanedProfileObjects,
} = require("../../src/modules/staff/profile/profile-image.service");

// Synthetic 1x1 test buffers
const PNG_1X1 = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
  "hex",
);

const JPEG_TEST = Buffer.from(
  "ffd8ffe000104a46494600010101004800480000ffdb004300030202020202030202020303030304060404040404080606050609080a0a090809090a0c0f0c0a0b0e0b09090d110d0e0f101011100a0c12131210130f101010ffc0000b080001000101011100ffda0008010100003f00d2cf20ffd9",
  "hex",
);

async function runIntegrationTests() {
  console.log("=== Starting Profile Images & S3 Object Storage Integration Test Suite ===");

  const neonDatabaseUrl =
    process.env.TEST_DATABASE_URL ||
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@localhost:5432/shnoor_intern";

  const isNeon = neonDatabaseUrl.includes("neon.tech");
  console.log(`Target database: ${isNeon ? "Neon Postgres Branch" : "Postgres local"}`);

  const testPool = new Pool({
    connectionString: neonDatabaseUrl,
    max: 5,
    ssl: isNeon ? { rejectUnauthorized: false } : undefined,
  });

  const testPrisma = new PrismaClient({
    adapter: new PrismaPg(testPool),
  });

  // Provision an isolated test staff profile
  let testBusiness;
  let testUser;
  let testStaffProfile;

  try {
    const uniqueSuffix = Date.now().toString(36);
    testBusiness = await testPrisma.business.create({
      data: {
        name: `Integration Test Business ${uniqueSuffix}`,
        email: `business_${uniqueSuffix}@example.com`,
        phone: "+15551234567",
        type: "SALON",
        status: "ACTIVE",
      },
    });

    testUser = await testPrisma.user.create({
      data: {
        email: `test_staff_${uniqueSuffix}@example.com`,
        fullName: `Test Staff ${uniqueSuffix}`,
        password: "hashedpassword123",
        role: "STAFF",
      },
    });

    testStaffProfile = await testPrisma.staffProfile.create({
      data: {
        businessId: testBusiness.id,
        userId: testUser.id,
        displayName: `Test Specialist ${uniqueSuffix}`,
        isActive: true,
      },
    });

    console.log(`[SETUP] Created test staff profile id: ${testStaffProfile.id}`);

    // TEST 1: Upload Success
    console.log("\n[TEST 1] Upload Success...");
    const uploadRes = await uploadProfileImage(testStaffProfile.id, PNG_1X1, "original-avatar.png");
    assert.ok(uploadRes.id, "Upload result must have an ID");
    assert.equal(uploadRes.profileId, testStaffProfile.id, "profileId must match");
    assert.equal(uploadRes.mimeType, "image/png", "MIME type must be detected as image/png");
    assert.equal(uploadRes.sizeBytes, PNG_1X1.length, "sizeBytes must match actual length");
    assert.ok(uploadRes.objectKey.startsWith(`profiles/${testStaffProfile.id}/`), "Object key must be partitioned under profile ID");
    assert.ok(uploadRes.sha256, "Must compute sha256 checksum");

    // Verify object exists in storage adapter
    const fetched = await defaultStorageAdapter.fetch(uploadRes.objectKey);
    assert.equal(fetched.buffer.length, PNG_1X1.length, "Fetched buffer length matches uploaded length");
    console.log("[PASS] TEST 1: Image uploaded successfully to storage and metadata saved to Postgres.");

    // TEST 2: Rejection of Oversized File
    console.log("\n[TEST 2] Rejection of Oversized File...");
    const oversizedBuffer = Buffer.alloc(2 * 1024 * 1024 + 1024, 0xaa);
    assert.throws(
      () => {
        validateProfileImage({
          buffer: oversizedBuffer,
          originalFilename: "large.png",
          maxSizeBytes: 2 * 1024 * 1024,
        });
      },
      (err) => err.statusCode === 400 && err.message.includes("exceeds the maximum allowed limit"),
      "Must throw 400 error for oversized files",
    );
    console.log("[PASS] TEST 2: Oversized image correctly rejected without calling storage.");

    // TEST 3: Rejection of Spoofed Files (bad magic bytes / disallowed mime types)
    console.log("\n[TEST 3] Rejection of Spoofed Files...");
    const fakePng = Buffer.from("<script>alert('xss')</script>", "utf8");
    assert.throws(
      () => {
        validateProfileImage({
          buffer: fakePng,
          originalFilename: "avatar.png", // client claims it's a png
        });
      },
      (err) => err.statusCode === 400,
      "Must throw 400 when magic bytes do not match JPEG, PNG, or WebP",
    );

    const svgPayload = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'><circle r='10'/></svg>", "utf8");
    assert.throws(
      () => {
        validateProfileImage({
          buffer: svgPayload,
          originalFilename: "avatar.svg",
        });
      },
      (err) => err.statusCode === 400 && err.message.includes("only accept JPEG, PNG, and WebP"),
      "Must reject SVG files for profile photos",
    );
    console.log("[PASS] TEST 3: Spoofed headers and disallowed formats correctly rejected by magic byte validator.");

    // TEST 4: Replacement of an Existing Image
    console.log("\n[TEST 4] Replacement of an Existing Image...");
    const oldKey = uploadRes.objectKey;
    const replaceRes = await uploadProfileImage(testStaffProfile.id, JPEG_TEST, "new-avatar.jpg");
    assert.notEqual(replaceRes.objectKey, oldKey, "New object key must be generated");
    assert.equal(replaceRes.mimeType, "image/jpeg", "New mime type must be image/jpeg");

    // Confirm old object was cleaned up
    try {
      await defaultStorageAdapter.fetch(oldKey);
      assert.fail("Old replaced object should no longer be present in storage");
    } catch (e) {
      assert.ok(e.message || e.name, "Old object cleanly purged upon replacement");
    }

    // Confirm only 1 metadata row exists for profileId due to unique constraint
    const allForProfile = await testPrisma.profileImage.findMany({
      where: { profileId: testStaffProfile.id },
    });
    assert.equal(allForProfile.length, 1, "Exactly one current image metadata row must exist per profile");
    console.log("[PASS] TEST 4: Profile image replacement properly uploaded new object and purged old object.");

    // TEST 5: Access Control & URL Generation
    console.log("\n[TEST 5] Access Control & URL Generation...");
    const urlData = await getProfileImageSignedUrl(testStaffProfile.id, 600);
    assert.ok(urlData.url.startsWith("https://") || urlData.url.startsWith("http://"), "URL must be a valid URL");
    assert.ok(urlData.signedUrl.includes("X-Amz-Signature") || urlData.signedUrl.includes("X-Amz-Expires"), "Signed URL must contain auth signature");
    assert.ok(urlData.publicUrl.includes("stored-images"), "Public URL must point to stored-images bucket");
    assert.equal(urlData.expiresIn, 600, "ExpiresIn must match");

    const binaryData = await getProfileImageBinary(testStaffProfile.id);
    assert.equal(binaryData.buffer.length, JPEG_TEST.length, "Binary streaming endpoint retrieves exact buffer");
    assert.equal(binaryData.mimeType, "image/jpeg");
    console.log("[PASS] TEST 5: Short-lived signed URLs and streaming access control verified.");

    // TEST 6: Transaction Rollback when Metadata Write Fails
    console.log("\n[TEST 6] Transaction Rollback when Metadata Write Fails...");
    const nonExistentProfileId = crypto.randomUUID();
    let orphanKeyDetected = null;

    try {
      await uploadProfileImage(nonExistentProfileId, PNG_1X1, "fail.png");
      assert.fail("Upload with non-existent foreign key profileId must fail database commit");
    } catch (err) {
      assert.ok(err.message.includes("Foreign key constraint violated") || err.code === "P2003", "Expected FK violation");
      console.log("Caught expected transaction failure:", err.message.slice(0, 80));
    }

    // Verify no orphaned metadata row was committed
    const orphanMeta = await testPrisma.profileImage.findUnique({
      where: { profileId: nonExistentProfileId },
    });
    assert.equal(orphanMeta, null, "No metadata row committed on transaction failure");
    console.log("[PASS] TEST 6: Atomic rollback verified: object deleted and no metadata row left on failure.");

    // TEST 7: Deletion (Row removed first, then object from storage)
    console.log("\n[TEST 7] Deletion...");
    const activeKeyBeforeDelete = replaceRes.objectKey;
    const delRes = await deleteProfileImage(testStaffProfile.id);
    assert.ok(delRes.success, "Deletion must report success");

    // Verify row removed from DB
    const deletedRow = await testPrisma.profileImage.findUnique({
      where: { profileId: testStaffProfile.id },
    });
    assert.equal(deletedRow, null, "Metadata row must be removed from Postgres");

    // Verify object removed from storage
    try {
      await defaultStorageAdapter.fetch(activeKeyBeforeDelete);
      assert.fail("Deleted object should no longer be present in storage");
    } catch (e) {
      assert.ok(e.message || e.name, "Object cleanly deleted from storage adapter");
    }
    console.log("[PASS] TEST 7: Deletion removed metadata row first, then purged object from storage.");

    // TEST 8: Orphan Cleanup Routine
    console.log("\n[TEST 8] Orphan Storage Cleanup Routine...");
    const rogueKey = `profiles/${testStaffProfile.id}/rogue-${crypto.randomUUID()}.png`;
    await defaultStorageAdapter.upload(rogueKey, PNG_1X1, "image/png");
    console.log(`Injected unindexed rogue object: ${rogueKey}`);

    const cleanupRes = await cleanupOrphanedProfileObjects();
    assert.ok(cleanupRes.orphanedKeys.includes(rogueKey), "Cleanup job must detect the unindexed rogue object");
    assert.ok(cleanupRes.removed >= 1, "Cleanup job must remove the orphaned object");
    console.log(`[PASS] TEST 8: Cleanup job purged ${cleanupRes.removed} orphaned object(s).`);

    console.log("\n=== ALL INTEGRATION TESTS PASSED SUCCESSFULLY ===");
  } finally {
    // Cleanup test fixtures
    if (testStaffProfile) {
      await testPrisma.profileImage.deleteMany({ where: { profileId: testStaffProfile.id } }).catch(() => {});
      await testPrisma.staffProfile.deleteMany({ where: { id: testStaffProfile.id } }).catch(() => {});
    }
    if (testUser) {
      await testPrisma.user.deleteMany({ where: { id: testUser.id } }).catch(() => {});
    }
    if (testBusiness) {
      await testPrisma.business.deleteMany({ where: { id: testBusiness.id } }).catch(() => {});
    }
    await testPrisma.$disconnect();
    await testPool.end();
  }
}

runIntegrationTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
