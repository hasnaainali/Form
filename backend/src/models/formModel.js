const pool = require('../config/db');

const formatDate = (dateVal) => {
    if (!dateVal) return null;
    try {
        if (typeof dateVal === 'string' && dateVal.length === 10) {
            return dateVal;
        }
        const date = new Date(dateVal);
        if (isNaN(date.getTime())) return null;
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch {
        return null;
    }
};

const saveForm = async (userId, profileData, educationData, experienceData, skillsData, recommendationData) => {
    await pool.execute(
        `UPDATE users SET cnic=?, dob=?, phoneNumber=?, gender=?, maritalStatus=?, about=?, profilePhoto=? WHERE id=?`,
        [profileData.cnic, formatDate(profileData.dob), profileData.phoneNumber, profileData.gender, profileData.maritalStatus, profileData.about, profileData.profilePhoto, userId]
    );

    await pool.execute('DELETE FROM education WHERE user_id = ?', [userId]);
    await pool.execute('DELETE FROM experience WHERE user_id = ?', [userId]);
    await pool.execute('DELETE FROM skills WHERE user_id = ?', [userId]);
    await pool.execute('DELETE FROM recommendations WHERE user_id = ?', [userId]);

    if (educationData && educationData.length > 0) {
        for (const edu of educationData) {
            const f = edu.fields || {};
            await pool.execute(
                `INSERT INTO education (user_id, degreeLevel, institute, startDate, endDate, obtainedMarks, totalMarks, cgpa, degreeNameMatric, degreeNameInter, degreeNameHigher, customLevel, customDegree, customDegreeMatric, customDegreeInter) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [userId, f.degreeLevel||null, f.institute||null, formatDate(f.startDate), formatDate(f.endDate), f.obtainedMarks||null, f.totalMarks||null, f.cgpa||null, f.degreeNameMatric||null, f.degreeNameInter||null, f.degreeNameHigher||null, f.customLevel||null, f.customDegree||null, f.customDegreeMatric||null, f.customDegreeInter||null]
            );
        }
    }

    if (experienceData && experienceData.length > 0) {
        for (const exp of experienceData) {
            const f = exp.fields || {};
            await pool.execute(
                `INSERT INTO experience (user_id, company, role, startDate, endDate, description) VALUES (?, ?, ?, ?, ?, ?)`,
                [userId, f.company||null, f.role||null, formatDate(f.startDate), formatDate(f.endDate), f.description||null]
            );
        }
    }

    if (skillsData && skillsData.length > 0) {
        for (const skill of skillsData) {
            const f = skill.fields || {};
            await pool.execute(
                `INSERT INTO skills (user_id, skillName, years, proficiency) VALUES (?, ?, ?, ?)`,
                [userId, f.skillName||null, f.years||null, f.proficiency||null]
            );
        }
    }

    if (recommendationData && recommendationData.length > 0) {
        for (const rec of recommendationData) {
            const f = rec.fields || {};
            await pool.execute(
                `INSERT INTO recommendations (user_id, name, relation, contact, message) VALUES (?, ?, ?, ?, ?)`,
                [userId, f.name||null, f.relation||null, f.contact||null, f.message||null]
            );
        }
    }

    return { message: 'Updated' };
};

const getFormByUserId = async (userId) => {
    const [userRows] = await pool.execute('SELECT * FROM users WHERE id = ?', [userId]);
    if (userRows.length === 0) return null;
    
    const user = userRows[0];
    if (user.dob) user.dob = formatDate(user.dob);
    
    const [eduRows] = await pool.execute('SELECT * FROM education WHERE user_id = ?', [userId]);
    const [expRows] = await pool.execute('SELECT * FROM experience WHERE user_id = ?', [userId]);
    const [skillRows] = await pool.execute('SELECT * FROM skills WHERE user_id = ?', [userId]);
    const [recRows] = await pool.execute('SELECT * FROM recommendations WHERE user_id = ?', [userId]);

    return {
        name: user.name,
        email: user.email,
        cnic: user.cnic,
        dob: user.dob,
        phoneNumber: user.phoneNumber,
        gender: user.gender,
        maritalStatus: user.maritalStatus,
        about: user.about,
        profilePhoto: user.profilePhoto,
        education: eduRows.map(r => ({ 
            id: r.id, 
            fields: { 
                ...r, 
                startDate: formatDate(r.startDate), 
                endDate: formatDate(r.endDate)
            } 
        })),
        experience: expRows.map(r => ({ 
            id: r.id, 
            fields: { 
                ...r, 
                startDate: formatDate(r.startDate), 
                endDate: formatDate(r.endDate)
            } 
        })),
        skills: skillRows.map(r => ({ id: r.id, fields: r })),
        recommendation: recRows.map(r => ({ id: r.id, fields: r }))
    };
};

const getAllForms = async () => {
    const [rows] = await pool.execute('SELECT id as user_id, name, email, role, cnic, dob, phoneNumber, gender, maritalStatus, about, profilePhoto FROM users');
    
    const result = [];
    for (const row of rows) {
        const [eduRows] = await pool.execute('SELECT * FROM education WHERE user_id = ?', [row.user_id]);
        const [expRows] = await pool.execute('SELECT * FROM experience WHERE user_id = ?', [row.user_id]);
        const [skillRows] = await pool.execute('SELECT * FROM skills WHERE user_id = ?', [row.user_id]);
        const [recRows] = await pool.execute('SELECT * FROM recommendations WHERE user_id = ?', [row.user_id]);
        
        if (row.dob) row.dob = formatDate(row.dob);
        
        const isSubmitted = row.cnic !== null;

        result.push({
            ...row,
            form_id: isSubmitted ? row.user_id : null,  
            profile_data: row,
            education: eduRows.map(r => ({ id: r.id, fields: { ...r, startDate: formatDate(r.startDate), endDate: formatDate(r.endDate) } })),
            experience: expRows.map(r => ({ id: r.id, fields: { ...r, startDate: formatDate(r.startDate), endDate: formatDate(r.endDate) } })),
            skills: skillRows.map(r => ({ id: r.id, fields: r })),
            recommendation: recRows.map(r => ({ id: r.id, fields: r }))
        });
    }
    return result;
};

const deleteFormByUserId = async (userId) => {
    await pool.execute(
        `UPDATE users SET cnic=NULL, dob=NULL, phoneNumber=NULL, gender=NULL, maritalStatus=NULL, about=NULL, profilePhoto=NULL WHERE id=?`,
        [userId]
    );
    await pool.execute('DELETE FROM education WHERE user_id = ?', [userId]);
    await pool.execute('DELETE FROM experience WHERE user_id = ?', [userId]);
    await pool.execute('DELETE FROM skills WHERE user_id = ?', [userId]);
    await pool.execute('DELETE FROM recommendations WHERE user_id = ?', [userId]);
};

module.exports = { saveForm, getFormByUserId, getAllForms, deleteFormByUserId };