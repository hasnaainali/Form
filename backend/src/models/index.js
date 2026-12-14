const User = require('./User');
const RefreshToken = require('./RefreshToken');
const Education = require('./Education');
const Experience = require('./Experience');
const Skill = require('./Skill');
const Recommendation = require('./Recommendation');

User.hasMany(RefreshToken, { foreignKey: 'user_id', onDelete: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Education, { foreignKey: 'user_id', as: 'Education', onDelete: 'CASCADE' });
Education.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Experience, { foreignKey: 'user_id', as: 'Experience', onDelete: 'CASCADE' });
Experience.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Skill, { foreignKey: 'user_id', as: 'Skill', onDelete: 'CASCADE' });
Skill.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Recommendation, { foreignKey: 'user_id', as: 'Recommendation', onDelete: 'CASCADE' });
Recommendation.belongsTo(User, { foreignKey: 'user_id' });

module.exports = { User, RefreshToken, Education, Experience, Skill, Recommendation };