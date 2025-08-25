const express = require('express');
const router = express.Router();
const programController = require('../controllers/program.controller');
const auth = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validate.middleware');

// All routes require authentication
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
 * /api/programs/now-on-air:
 *   get:
 *     summary: Get currently airing program
 *     tags: [Programs]
 *     security:
 *       - BearerAuth: []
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
 */
router.get('/now-on-air', programController.getNowOnAir);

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