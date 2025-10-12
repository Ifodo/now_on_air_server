const express = require('express');
const router = express.Router();
const programController = require('../controllers/program.controller');
const auth = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validate.middleware');

// Public endpoint - No authentication required
/**
 * @swagger
 * /api/programs/now-on-air:
 *   get:
 *     summary: Get currently airing program (Public endpoint)
 *     tags: [Programs]
 *     parameters:
 *       - in: query
 *         name: stationName
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the station
 *         example: "Cool FM"
 *     responses:
 *       200:
 *         description: Currently airing program
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 program:
 *                   $ref: '#/components/schemas/Program'
 *       400:
 *         description: Station name is required
 *       404:
 *         description: Station not found
 */
router.get('/now-on-air', programController.getNowOnAir);

// All routes below require authentication
router.use(auth);

/**
 * @swagger
 * /api/programs:
 *   post:
 *     summary: Create a new program
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Program'
 *     responses:
 *       201:
 *         description: Program created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 */
router.post('/', validate(schemas.program), programController.createProgram);

/**
 * @swagger
 * /api/programs:
 *   get:
 *     summary: Get all programs for the station
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of programs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 programs:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Program'
 */
router.get('/', programController.getPrograms);

/**
 * @swagger
 * /api/programs/day/{day}:
 *   get:
 *     summary: Get programs for a specific day
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: day
 *         required: true
 *         schema:
 *           type: string
 *           enum: [Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday]
 *     responses:
 *       200:
 *         description: List of programs for the specified day
 *       400:
 *         description: Invalid day parameter
 */
router.get('/day/:day', programController.getProgramsByDay);

/**
 * @swagger
 * /api/programs/now-and-next:
 *   get:
 *     summary: Get combined Now On Air and Up Next summary
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Combined summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 nowOnAir:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     programName:
 *                       type: string
 *                       example: "Morning Show"
 *                     duration:
 *                       type: object
 *                       properties:
 *                         start:
 *                           type: string
 *                           example: "06:00"
 *                         end:
 *                           type: string
 *                           example: "09:00"
 *                     oaps:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["John Doe", "Jane Smith"]
 *                     image:
 *                       type: string
 *                       example: "http://localhost:5000/uploads/123-image.jpg"
 *                 upNext:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     programName:
 *                       type: string
 *                       example: "Midday Groove"
 *                     duration:
 *                       type: object
 *                       properties:
 *                         start:
 *                           type: string
 *                           example: "09:00"
 *                         end:
 *                           type: string
 *                           example: "12:00"
 *                     oaps:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["Alex Brown"]
 *                     image:
 *                       type: string
 *                       example: "http://localhost:5000/uploads/456-image.jpg"
 */
router.get('/now-and-next', programController.getNowAndNextSummary);

/**
 * @swagger
 * /api/programs/up-next:
 *   get:
 *     summary: Get next scheduled program
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Next scheduled program
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 program:
 *                   $ref: '#/components/schemas/Program'
 */
router.get('/up-next', programController.getUpNext);

/**
 * @swagger
 * /api/programs/{id}:
 *   put:
 *     summary: Update a program
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Program'
 *     responses:
 *       200:
 *         description: Program updated successfully
 *       404:
 *         description: Program not found
 */
router.put('/:id', validate(schemas.program), programController.updateProgram);

/**
 * @swagger
 * /api/programs/{id}:
 *   delete:
 *     summary: Delete a program
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Program deleted successfully
 *       404:
 *         description: Program not found
 */
router.delete('/:id', programController.deleteProgram);

module.exports = router; 