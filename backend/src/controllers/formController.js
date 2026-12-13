const formModel = require('../models/formModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './uploads';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage }).single('profilePhoto');

const submitForm = async (req, res) => {
    upload(req, res, async (err) => {
        if (err) return res.status(400).json({ message: 'Image upload failed' });

        try {
            const { userId, profileData, education, experience, skills, recommendation } = req.body;

            const parsedProfile = JSON.parse(profileData);
            const existingForm = await formModel.getFormByUserId(userId);
            
            if (existingForm && existingForm.profilePhoto) {
                const oldImagePath = path.join(__dirname, '../../', existingForm.profilePhoto);
                if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
            }

            if (req.file) {
                parsedProfile.profilePhoto = `/uploads/${req.file.filename}`;
            } else if (existingForm && existingForm.profilePhoto) {
                parsedProfile.profilePhoto = existingForm.profilePhoto;
            }

            const result = await formModel.saveForm(
                userId, parsedProfile, JSON.parse(education), JSON.parse(experience), JSON.parse(skills), JSON.parse(recommendation)
            );
            
            res.status(200).json({ ...result, profileData: parsedProfile });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    });
};

const getMyForm = async (req, res) => {
    try {
        const { userId } = req.params;
        const form = await formModel.getFormByUserId(userId);
        if (!form) return res.status(404).json({ message: 'No form found' });
        
        const { id, user_id, created_at, updated_at, education, experience, skills, recommendation, ...profileData } = form;
        res.json({ profile_data: profileData, education, experience, skills, recommendation });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getAllForms = async (req, res) => {
    try {
        const forms = await formModel.getAllForms();
        res.json(forms);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteForm = async (req, res) => {
    try {
        const { userId } = req.params;
        const existingForm = await formModel.getFormByUserId(userId);

        if (existingForm && existingForm.profilePhoto) {
            const imagePath = path.join(__dirname, '../../', existingForm.profilePhoto);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }

        await formModel.deleteFormByUserId(userId);
        res.json({ message: 'Form and image deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { submitForm, getMyForm, getAllForms, deleteForm };