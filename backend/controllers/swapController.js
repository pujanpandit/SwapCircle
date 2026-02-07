const mongoose = require('mongoose');
const Swap = require('../models/Swap');
const Item = require('../models/Items');
const User = require('../models/User');

async function getItemAndOwner(itemId) {
    const item = await Item.findById(itemId);
    if (!item) throw { status: 404, message: "Item not found" };
    if (!item.owner) throw { status: 400, message: "Item has no owner" };
    return item;
}

function fixMessages(swap) {
    if (!swap.messages) return swap;
    swap.messages = swap.messages.map(m => ({
        ...m._doc,
        sender: m.sender || {
            name: 'Deleted User',
            profilePic: '/uploads/default-profile.png',
            mobile: '',
            _id: `deleted-${Math.random()}`
        }
    }));
    return swap;
}

// Create Swap
exports.createSwap = async (req, res) => {
    try {
        const senderId = req.user._id;
        const { senderItemId, receiverItemId } = req.body;

        const senderItem = await getItemAndOwner(senderItemId);
        const receiverItem = await getItemAndOwner(receiverItemId);

        if (String(senderItem.owner) === String(receiverItem.owner) && String(senderItem.owner) === String(senderId)) {
            return res.status(400).json({ message: 'Both items belong to you - cannot create swap with yourself' });
        }
        if (String(senderId) !== String(senderItem.owner)) {
            return res.status(403).json({ message: "You must be the owner of the offered item" });
        }

        const swap = new Swap({
            senderId,
            receiverId: receiverItem.owner,
            senderItemId,
            receiverItemId,
            status: 'pending',
            history: [{ action: 'created', by: senderId, note: 'Swap request created' }]
        });

        await swap.save();
        res.status(201).json(swap);

    } catch (error) {
        console.error(error);
        res.status(error.status || 500).json({ message: error.message || "server error" });
    }
};


// List user swaps
exports.listUserSwaps = async (req, res) => {
    try {
        const userId = req.user._id;
        const swaps = await Swap.find({
            $or: [{ senderId: userId }, { receiverId: userId }],
            status: { $ne: 'completed' }
        })
            .populate('senderId', 'name profilePic mobile')
            .populate('receiverId', 'name profilePic mobile')
            .populate('senderItemId')
            .populate('receiverItemId')
            .populate('history.by', 'name profilePic mobile')
            .sort({ updatedAt: -1 })
            .lean();


        res.json(swaps);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "server error" });
    }
};

// Get single swap
exports.getSwap = async (req, res) => {
    try {
        let swap = await Swap.findById(req.params.id)
            .populate('senderId', 'name profilePic mobile')
            .populate('receiverId', 'name profilePic mobile')
            .populate('senderItemId')
            .populate('receiverItemId')
            .populate({ path: 'messages.sender', select: 'name profilePic mobile' });

        if (!swap) return res.status(404).json({ message: 'Swap not found' });

        swap = fixMessages(swap);

        res.json(swap);
    } catch (err) {
        console.error("getSwap error:", err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Add message
exports.addMessage = async (req, res) => {
    try {
        const swap = await Swap.findById(req.params.id);
        if (!swap) return res.status(404).json({ message: 'Swap not found' });

        const userId = req.user._id;
        const { text, offeredItemId } = req.body;

        // Ownership check
        if (![String(swap.senderId), String(swap.receiverId)].includes(String(userId))) {
            return res.status(403).json({ message: 'Not part of this swap' });
        }
        if (offeredItemId) {
            const item = await Item.findById(offeredItemId);
            if (!item || String(item.owner) !== String(userId)) {
                return res.status(400).json({ message: 'Invalid offered item' });
            }
        }

        swap.messages.push({ sender: userId, text, offeredItemId });
        swap.status = 'negotiation';
        await swap.save();

        let populated = await Swap.findById(swap._id)
            .populate('senderId', 'name profilePic mobile')
            .populate('receiverId', 'name profilePic mobile')
            .populate('senderItemId')
            .populate('receiverItemId')
            .populate({ path: 'messages.sender', select: 'name profilePic mobile' });

        populated = fixMessages(populated);

        res.json(populated);
    } catch (err) {
        console.error("addMessage error:", err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.respondToSwap = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { action } = req.body;
    const swap = await Swap.findById(req.params.id);

    if (!swap) return res.status(404).json({ message: 'Swap not found' });
    if (!['accept', 'reject', 'cancel'].includes(action))
      return res.status(400).json({ message: 'Invalid action' });

    const userId = req.user._id;

    if (action === 'reject' && String(swap.receiverId) !== String(userId))
      return res.status(403).json({ message: 'Only receiver can reject' });
    if (action === 'cancel' && String(swap.senderId) !== String(userId))
      return res.status(403).json({ message: 'Only sender can cancel' });
    if (action === 'accept' && String(swap.receiverId) !== String(userId))
      return res.status(403).json({ message: 'Only receiver can accept' });

    if (action === 'reject') swap.status = 'rejected';
    if (action === 'cancel') swap.status = 'cancelled';

    if (action === 'accept') {
      const senderItem = await Item.findById(swap.senderItemId);
      const receiverItem = await Item.findById(swap.receiverItemId);

      // swap owners
      const tmpOwner = senderItem.owner;
      senderItem.owner = receiverItem.owner;
      receiverItem.owner = tmpOwner;

      senderItem.isAvailable = false;
      receiverItem.isAvailable = false;
      senderItem.status = "completed";
      receiverItem.status = "completed";

      await senderItem.save();
      await receiverItem.save();

      swap.status = 'completed';

      const user1 = await User.findById(swap.senderId);
      const user2 = await User.findById(swap.receiverId);
      user1.points += 10;
      user2.points += 10;
      const getBadge = (points) =>
        points >= 150 ? "Pro Swapper" : points >= 50 ? "Trader" : "Beginner";
      user1.badge = getBadge(user1.points);
      user2.badge = getBadge(user2.points);
      await user1.save();
      await user2.save();
    }

    swap.history.push({ action, by: userId });
    await swap.save();

    let populated = await Swap.findById(swap._id)
      .populate('senderId', 'name profilePic mobile')
      .populate('receiverId', 'name profilePic mobile')
      .populate('senderItemId')
      .populate('receiverItemId')
      .populate({ path: 'messages.sender', select: 'name profilePic mobile' });

    populated = fixMessages(populated);

    await session.endSession();
    res.json({ message: `Swap ${action}ed`, swap: populated });
  } catch (err) {
    await session.endSession();
    console.error("respondToSwap error:", err);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.deleteSwap = async (req, res) => {
    try {
        const swap = await Swap.findById(req.params.id);
        if (!swap) return res.status(404).json({ message: 'Swap not found' });

        if (String(req.user._id) !== String(swap.senderId) && String(req.user._id) !== String(swap.receiverId)) {
            return res.status(403).json({ message: 'Not authorized to delete this swap' });
        }

        await Swap.findByIdAndDelete(req.params.id);

        res.json({ message: 'Swap deleted successfully' });
    } catch (err) {
        console.error("deleteSwap error:", err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};





