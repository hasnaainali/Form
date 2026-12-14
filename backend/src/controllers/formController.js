const { User, Education, Experience, Skill, Recommendation } = require('../models');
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

            const user = await User.findByPk(userId);
            if (!user) return res.status(404).json({ message: 'User not found' });

            if (user.profilePhoto) {
                const oldImagePath = path.join(__dirname, '../../', user.profilePhoto);
                if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
            }

            if (req.file) {
                parsedProfile.profilePhoto = `/uploads/${req.file.filename}`;
            } else {
                parsedProfile.profilePhoto = user.profilePhoto;
            }

            await user.update({
                cnic: parsedProfile.cnic,
                dob: parsedProfile.dob,
                phoneNumber: parsedProfile.phoneNumber,
                gender: parsedProfile.gender,
                maritalStatus: parsedProfile.maritalStatus,
                about: parsedProfile.about,
                profilePhoto: parsedProfile.profilePhoto
            });

            await Education.destroy({ where: { user_id: userId } });
            await Experience.destroy({ where: { user_id: userId } });
            await Skill.destroy({ where: { user_id: userId } });
            await Recommendation.destroy({ where: { user_id: userId } });

            const eduData = JSON.parse(education).map(e => ({ ...e.fields, user_id: userId }));
            const expData = JSON.parse(experience).map(e => ({ ...e.fields, user_id: userId }));
            const skillData = JSON.parse(skills).map(e => ({ ...e.fields, user_id: userId }));
            const recData = JSON.parse(recommendation).map(e => ({ ...e.fields, user_id: userId }));

            if (eduData.length > 0) await Education.bulkCreate(eduData);
            if (expData.length > 0) await Experience.bulkCreate(expData);
            if (skillData.length > 0) await Skill.bulkCreate(skillData);
            if (recData.length > 0) await Recommendation.bulkCreate(recData);

            res.status(200).json({ message: 'Form saved', profileData: parsedProfile });
        } catch (error) {
            res.status(500).json({ message: 'Server error' });
        }
    });
};

const getMyForm = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findByPk(userId, {
            include: ['Education', 'Experience', 'Skill', 'Recommendation']
        });
        
        if (!user) return res.status(404).json({ message: 'No form found' });

        const formatData = (data) => {
            if (!data || !Array.isArray(data)) return [];
            return data.map(item => ({
                id: item.id,
                fields: item.toJSON()
            }));
        };

        res.json({
            profile_data: user.toJSON(),
            education: formatData(user.Education),
            experience: formatData(user.Experience),
            skills: formatData(user.Skill),
            recommendation: formatData(user.Recommendation)
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getAllForms = async (req, res) => {
    try {
        const users = await User.findAll({
            include: ['Education', 'Experience', 'Skill', 'Recommendation']
        });
        
        const formattedUsers = users.map(user => {
            const u = user.toJSON();
            return {
                ...u,
                user_id: u.id,
                profile_data: u,
                education: u.Education?.map(e => ({ id: e.id, fields: e })) || [],
                experience: u.Experience?.map(e => ({ id: e.id, fields: e })) || [],
                skills: u.Skill?.map(e => ({ id: e.id, fields: e })) || [],
                recommendation: u.Recommendation?.map(e => ({ id: e.id, fields: e })) || [],
                form_id: u.cnic ? u.id : null
            };
        });

        res.json(formattedUsers);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteForm = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.profilePhoto) {
            const imagePath = path.join(__dirname, '../../', user.profilePhoto);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }

        await Education.destroy({ where: { user_id: userId } });
        await Experience.destroy({ where: { user_id: userId } });
        await Skill.destroy({ where: { user_id: userId } });
        await Recommendation.destroy({ where: { user_id: userId } });
        await user.update({ cnic: null, dob: null, phoneNumber: null, gender: null, maritalStatus: null, about: null, profilePhoto: null });

        res.json({ message: 'Form and image deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { submitForm, getMyForm, getAllForms, deleteForm };