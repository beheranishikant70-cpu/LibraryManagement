const express = require('express');
const router  = express.Router();
const { getUsers, getUser, createUser, updateUser, deleteUser, toggleUserStatus } = require('../controllers/userController');

router.get('/',    getUsers);
router.get('/:id', getUser);
router.post('/',   createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.put('/:id/toggle-status', toggleUserStatus);

module.exports = router;
