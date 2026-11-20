const announcementsService = require("./announcements.service");

async function getAnnouncements(req, res, next) {
  try {
    const result = await announcementsService.getAnnouncements(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getAnnouncementStats(req, res, next) {
  try {
    const stats = await announcementsService.getAnnouncementStats();
    res.json({ success: true, stats, data: stats });
  } catch (error) {
    next(error);
  }
}

async function getAvailableTenants(req, res, next) {
  try {
    const tenants = await announcementsService.getAvailableTenants();
    res.json({ success: true, tenants, data: tenants });
  } catch (error) {
    next(error);
  }
}

async function getAnnouncementById(req, res, next) {
  try {
    const announcement = await announcementsService.getAnnouncementById(req.params.id);
    res.json({ success: true, announcement, data: announcement });
  } catch (error) {
    next(error);
  }
}

async function createAnnouncement(req, res, next) {
  try {
    const announcement = await announcementsService.createAnnouncement(req.user, req.body);

    res.status(201).json({
      success: true,
      announcement,
      data: announcement,
      message: announcement.status === "Published" ? "Announcement published successfully." : "Announcement saved successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function updateAnnouncement(req, res, next) {
  try {
    const announcement = await announcementsService.updateAnnouncement(req.params.id, req.body, req.user);
    res.json({
      success: true,
      announcement,
      data: announcement,
      message: "Announcement updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function publishAnnouncement(req, res, next) {
  try {
    const announcement = await announcementsService.publishAnnouncement(req.params.id, req.user);
    res.json({
      success: true,
      announcement,
      data: announcement,
      message: "Announcement published successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function deactivateAnnouncement(req, res, next) {
  try {
    const announcement = await announcementsService.deactivateAnnouncement(req.params.id);
    res.json({
      success: true,
      announcement,
      data: announcement,
      message: "Announcement archived successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function deleteAnnouncement(req, res, next) {
  try {
    const result = await announcementsService.deleteAnnouncement(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAnnouncements,
  getAnnouncementStats,
  getAvailableTenants,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  deactivateAnnouncement,
  deleteAnnouncement,
};
