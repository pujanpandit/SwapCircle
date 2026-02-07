const User = require('../models/User');

const updateMe = async(req, res) => {
    try {
        const {name, email} = req.body;
        const userId = req.user._id;

        let updateData = {name, email};

        if(req.file) {
           updateData.profilePic = req.file.filename;
        }

        const updatedUser = await User.findByIdAndUpdate(userId, updateData, {new: true, runValidators: true});

       if(!updatedUser) return res.status(404).json({message: "user not found"});

        res.json({message: "profile updated", user: updatedUser});

    } catch (error) {
        console.log("error in updateMe",error);
        res.status(500).json({message: error.message});
    
    }
}

module.exports = updateMe;