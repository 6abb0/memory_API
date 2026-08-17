const Memory = require('../models/memory.model');
const validateObjectId = require('../utils/validateObjectId');

const getMemories = async (req, res) => {
  try {
    const memories = await Memory.find();

    res.status(200).json({
      success: true,
      count: memories.length,
      data: memories
    });
  } catch (error) {
    console.error('Error obteniendo memorias:', error);

    res.status(500).json({
      success: false,
      message: 'Error obteniendo las memorias'
    });
  }
};

const searchMemories = async (req, res) => {
  try {
    const { topic, tag, min_importance, limit } = req.query;

    if (!topic && !tag && !min_importance) {
      return res.status(400).json({
        success: false,
        message: 'Debés proporcionar al menos un criterio de búsqueda'
      });
    }

    let query = {};

    if (topic) {
      query.topic = topic;
    }

    if (tag) {
      query.tags = tag;
    }

    if (min_importance) {
      const importance = Number(min_importance);

      if (!Number.isInteger(importance) || importance < 1 || importance > 10) {
        return res.status(400).json({
          success: false,
          message: 'min_importance debe ser un entero entre 1 y 10'
        });
      }

      query.importance = {
        $gte: importance
      };
    }

    let resultLimit = 10;

    if (limit !== undefined) {
      resultLimit = Number(limit);

      if (!Number.isInteger(resultLimit) || resultLimit < 1 || resultLimit > 50) {
        return res.status(400).json({
          success: false,
          message: 'limit debe ser un entero entre 1 y 50'
        });
      }
    }

    const memories = await Memory.find(query)
      .sort({ importance: -1 })
      .limit(resultLimit);

    res.status(200).json({
      success: true,
      count: memories.length,
      data: memories
    });

  } catch (error) {
    console.error('Error buscando las memorias:', error);

    res.status(500).json({
      success: false,
      message: 'Error buscando las memorias'
    });
  }
};

const createMemory = async (req, res) => {
  try {
    const {
      type,
      topic,
      content,
      importance,
      tags,
      source
    } = req.body;

    const memory = await Memory.create({
      type,
      topic,
      content,
      importance,
      tags,
      source
    });

    res.status(201).json({
      success: true,
      data: memory
    });

  } catch (error) {
    console.error('Error creando memoria:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Los datos de la memoria no son válidos',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error interno creando la memoria'
    });
  }
};
const updateMemory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
      success: false,
      message: 'El ID de la memoria no es válido'
    });
}

    const allowedFields = [
      'type',
      'topic',
      'content',
      'importance',
      'tags',
      'source'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Debés proporcionar al menos un campo para actualizar'
      });
    }

    const memory = await Memory.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: 'Memoria no encontrada'
      });
    }

    res.status(200).json({
      success: true,
      data: memory
    });

  } catch (error) {
    console.error('Error actualizando memoria:', error);

    res.status(400).json({
      success: false,
      message: 'Error actualizando la memoria',
      error: error.message
    });
  }
};

const deleteMemory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
      success: false,
      message: 'El ID de la memoria no es válido'
    });
}

    const memory = await Memory.findByIdAndDelete(id);

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: 'Memoria no encontrada'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Memoria eliminada correctamente',
      data: memory
    });

  } catch (error) {
    console.error('Error eliminando memoria:', error);

    res.status(400).json({
      success: false,
      message: 'Error eliminando la memoria',
      error: error.message
    });
  }
};

const getMemoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'El ID de la memoria no es válido'
      });
    }

    const memory = await Memory.findById(id);

    if (!memory) {
      return res.status(404).json({
        success: false,
        message: 'Memoria no encontrada'
      });
    }

    res.status(200).json({
      success: true,
      data: memory
    });

  } catch (error) {
    console.error('Error obteniendo la memoria:', error);

    res.status(500).json({
      success: false,
      message: 'Error obteniendo la memoria'
    });
  }
};

const getContext = async (req, res) => {
  try {
    const {
      topic,
      tags,
      min_importance,
      limit
    } = req.body;

    if (!topic && !tags) {
      return res.status(400).json({
        success: false,
        message: 'Debés proporcionar topic o tags'
      });
    }

    let query = {};

    if (topic) {
      query.topic = topic;
    }

    if (tags && Array.isArray(tags)) {
      query.tags = {
        $in: tags
      };
    }

    if (min_importance !== undefined) {
      const importance = Number(min_importance);

      if (
        !Number.isInteger(importance) ||
        importance < 1 ||
        importance > 10
      ) {
        return res.status(400).json({
          success: false,
          message: 'min_importance debe ser un entero entre 1 y 10'
        });
      }

      query.importance = {
        $gte: importance
      };
    }

    let resultLimit = 10;

    if (limit !== undefined) {
      resultLimit = Number(limit);

      if (
        !Number.isInteger(resultLimit) ||
        resultLimit < 1 ||
        resultLimit > 50
      ) {
        return res.status(400).json({
          success: false,
          message: 'limit debe ser un entero entre 1 y 50'
        });
      }
    }

    const memories = await Memory.find(query)
      .sort({
        importance: -1,
        created_at: -1
      })
      .limit(resultLimit);

    res.status(200).json({
      success: true,
      count: memories.length,
      data: memories
    });

  } catch (error) {
    console.error('Error obteniendo contexto:', error);

    res.status(500).json({
      success: false,
      message: 'Error obteniendo contexto'
    });
  }
};

module.exports = {
  getMemories,
  searchMemories,
  createMemory,
  updateMemory,
  deleteMemory,
  getMemoryById,
  getContext
};