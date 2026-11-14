const announcementsService = require("./announcements.service");

async function getAnnouncements(req, res, next) {
  try {
    const result = await announcementsService.getAnnouncements(req.user, req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getAnnouncementStats(req, res, next) {
  try {
    const summary = await announcementsService.getAnnouncementStats(req.user);
    res.json({
      success: true,
      summary,
      stats: summary,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}

async function getAvailableTenants(req, res, next) {
  try {
    const tenants = await announcementsService.getAvailableTenants(req.user);
    res.json({
      success: true,
      tenants,
      data: tenants,
    });
  } catch (error) {
    next(error);
  }
}

async function getAnnouncementById(req, res, next) {
  try {
    const announcement = await announcementsService.getAnnouncementById(req.user, req.params.id);
    res.json({
      success: true,
      announcement,
      data: announcement,
    });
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
      message: "Announcement created successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function updateAnnouncement(req, res, next) {
  try {
    const announcement = await announcementsService.updateAnnouncement(
      req.user,
      req.params.id,
      req.body
    );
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

async function toggleArchiveAnnouncement(req, res, next) {
  try {
    const announcement = await announcementsService.toggleArchiveAnnouncement(
      req.user,
      req.params.id
    );
    res.json({
      success: true,
      announcement,
      data: announcement,
      message: "Announcement status updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function publishAnnouncement(req, res, next) {
  try {
    const announcement = await announcementsService.publishAnnouncement(
      req.user,
      req.params.id
    );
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

async function deleteAnnouncement(req, res, next) {
  try {
    const result = await announcementsService.deleteAnnouncement(req.user, req.params.id);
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
  toggleArchiveAnnouncement,
  publishAnnouncement,
  deleteAnnouncement,
};
