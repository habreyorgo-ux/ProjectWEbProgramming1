const classModel = require('../models/classModel');

class ClassController {
    static async getAllClasses(req, res) {
        try {
            const classes = await classModel.getAllClasses();
            res.json(classes);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
    static async getClassById(req, res) {
        try {
            const classId = req.params.id;
            const classData = await classModel.findByIdClass(classId);
            if (!classData) {
                return res.status(404).json({ message: 'Class not found' });
            }
            res.json(classData);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
  }
static async createClass(req, res) {
        try {
            const { name,trainer_id, start_time,end_time, capacity } = req.body;
            if (!name  || !trainer_id || !start_time || !end_time || !capacity) {
                return res.status(400).json({ message: 'All fields are required' });
            }
            const newClassId = await classModel.createClass(name, trainer_id, start_time, end_time, capacity);
            res.status(201).json({ message: 'Class created successfully', classId: newClassId });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
   }
}


module.exports = ClassController;
