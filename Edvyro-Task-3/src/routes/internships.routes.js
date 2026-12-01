const express = require("express");
const { createInternshipsController } = require("../controllers/internships.controller");

function createInternshipsRouter(db) {
  const router = express.Router();
  const controller = createInternshipsController(db);

  router.get("/", controller.listInternships);
  router.get("/:id", controller.getInternshipById);

  return router;
}

module.exports = {
  createInternshipsRouter,
};
