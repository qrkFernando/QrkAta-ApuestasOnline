const validator = require('validator');

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        message: 'Validation error',
        errors: errors
      });
    }
    
    next();
  };
};

// User registration validation
const validateRegistration = (req, res, next) => {
  const { username, email, password, firstName, lastName, dateOfBirth } = req.body;
  const errors = [];

  // Username validation
  if (!username) {
    errors.push({ field: 'username', message: 'El nombre de usuario es requerido' });
  } else if (username.length < 3 || username.length > 30) {
    errors.push({ field: 'username', message: 'El nombre de usuario debe tener entre 3 y 30 caracteres' });
  } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.push({ field: 'username', message: 'El nombre de usuario solo puede contener letras, números y guiones bajos' });
  }

  // Email validation
  if (!email) {
    errors.push({ field: 'email', message: 'El email es requerido' });
  } else if (!validator.isEmail(email)) {
    errors.push({ field: 'email', message: 'Por favor proporciona un email válido' });
  }

  // Password validation (simplificada)
  if (!password) {
    errors.push({ field: 'password', message: 'La contraseña es requerida' });
  } else if (password.length < 6) {
    errors.push({ field: 'password', message: 'La contraseña debe tener al menos 6 caracteres' });
  }

  // First name validation
  if (!firstName) {
    errors.push({ field: 'firstName', message: 'El nombre es requerido' });
  } else if (firstName.length < 2 || firstName.length > 50) {
    errors.push({ field: 'firstName', message: 'El nombre debe tener entre 2 y 50 caracteres' });
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.-]+$/.test(firstName)) {
    errors.push({ field: 'firstName', message: 'El nombre contiene caracteres inválidos' });
  }

  // Last name validation
  if (!lastName) {
    errors.push({ field: 'lastName', message: 'El apellido es requerido' });
  } else if (lastName.length < 2 || lastName.length > 50) {
    errors.push({ field: 'lastName', message: 'El apellido debe tener entre 2 y 50 caracteres' });
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.-]+$/.test(lastName)) {
    errors.push({ field: 'lastName', message: 'El apellido contiene caracteres inválidos' });
  }

  // Date of birth validation (must be at least 18 years old)
  if (!dateOfBirth) {
    errors.push({ field: 'dateOfBirth', message: 'La fecha de nacimiento es requerida' });
  } else if (!validator.isDate(dateOfBirth)) {
    errors.push({ field: 'dateOfBirth', message: 'Por favor proporciona una fecha de nacimiento válida' });
  } else {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    if (age < 18) {
      errors.push({ field: 'dateOfBirth', message: 'Debes tener al menos 18 años para registrarte' });
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Error de validación',
      errors: errors
    });
  }

  next();
};

// Login validation
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push({ field: 'email', message: 'El email es requerido' });
  } else if (!validator.isEmail(email)) {
    errors.push({ field: 'email', message: 'Por favor proporciona un email válido' });
  }

  if (!password) {
    errors.push({ field: 'password', message: 'La contraseña es requerida' });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation error',
      errors: errors
    });
  }

  next();
};

// Transaction validation
const validateTransaction = (req, res, next) => {
  const { amount, type } = req.body;
  const errors = [];

  if (!amount) {
    errors.push({ field: 'amount', message: 'Amount is required' });
  } else if (!validator.isFloat(amount.toString(), { min: 0.01 })) {
    errors.push({ field: 'amount', message: 'Amount must be a positive number with minimum value of 0.01' });
  } else if (parseFloat(amount) > 100000) {
    errors.push({ field: 'amount', message: 'Maximum transaction amount is €100,000' });
  }

  if (!type) {
    errors.push({ field: 'type', message: 'Transaction type is required' });
  } else if (!['deposit', 'withdrawal'].includes(type)) {
    errors.push({ field: 'type', message: 'Transaction type must be either "deposit" or "withdrawal"' });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation error',
      errors: errors
    });
  }

  next();
};

// Bet validation
const validateBet = (req, res, next) => {
  const { eventId, oddsId, betAmount, betType, outcomeSelected } = req.body;
  const errors = [];

  if (!eventId) {
    errors.push({ field: 'eventId', message: 'Event ID is required' });
  } else if (!validator.isInt(eventId.toString(), { min: 1 })) {
    errors.push({ field: 'eventId', message: 'Event ID must be a positive integer' });
  }

  if (!oddsId) {
    errors.push({ field: 'oddsId', message: 'Odds ID is required' });
  } else if (!validator.isInt(oddsId.toString(), { min: 1 })) {
    errors.push({ field: 'oddsId', message: 'Odds ID must be a positive integer' });
  }

  if (!betAmount) {
    errors.push({ field: 'betAmount', message: 'Bet amount is required' });
  } else if (!validator.isFloat(betAmount.toString(), { min: 1 })) {
    errors.push({ field: 'betAmount', message: 'Bet amount must be at least €1' });
  } else if (parseFloat(betAmount) > 10000) {
    errors.push({ field: 'betAmount', message: 'Maximum bet amount is €10,000' });
  }

  if (!betType) {
    errors.push({ field: 'betType', message: 'Bet type is required' });
  } else if (betType.length > 50) {
    errors.push({ field: 'betType', message: 'Bet type is too long' });
  }

  if (!outcomeSelected) {
    errors.push({ field: 'outcomeSelected', message: 'Outcome selection is required' });
  } else if (outcomeSelected.length > 100) {
    errors.push({ field: 'outcomeSelected', message: 'Outcome selection is too long' });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation error',
      errors: errors
    });
  }

  next();
};

// Phone number validation
const validatePhoneNumber = (phone) => {
  if (!phone) return true; // Phone is optional
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Check if it's a valid length (between 10 and 15 digits)
  return cleaned.length >= 10 && cleaned.length <= 15;
};

// Sanitize input strings
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return validator.escape(input.trim());
};

// Pagination validation
const validatePagination = (req, res, next) => {
  const { page = 1, limit = 20 } = req.query;
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  if (isNaN(pageNum) || pageNum < 1) {
    return res.status(400).json({
      message: 'Page must be a positive integer'
    });
  }
  
  if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
    return res.status(400).json({
      message: 'Limit must be between 1 and 100'
    });
  }
  
  req.pagination = {
    page: pageNum,
    limit: limitNum,
    offset: (pageNum - 1) * limitNum
  };
  
  next();
};

module.exports = {
  validate,
  validateRegistration,
  validateLogin,
  validateTransaction,
  validateBet,
  validatePhoneNumber,
  sanitizeInput,
  validatePagination
};