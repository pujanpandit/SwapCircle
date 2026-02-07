const mongoose = require('mongoose');
const {Schema} = mongoose;

const MessageSchema = new Schema({
    sender: {type: Schema.Types.ObjectId, ref: 'User', require: true},
    text: {type: String, require: true},
    offeredItemId: {type: Schema.Types.ObjectId, ref: 'Item'},
    createdAt: {type: Date, default: Date.now}
})

const SwapSchema = new Schema({
    senderId: {type: Schema.Types.ObjectId, ref: 'User', require: true},
    receiverId: {type: Schema.Types.ObjectId, ref: 'User', require: true},
    senderItemId: {type: Schema.Types.ObjectId, ref: 'Item', require: true},
    receiverItemId: {type: Schema.Types.ObjectId, ref: 'Item', require: true},
    status: {
        type: String,
        enum: ['pending', 'negotiation', 'accepted', 'rejected', 'cancelled', 'completed'],
        default: 'pending'
    },
    messages: [MessageSchema],
    history: [{
        action: {type: String},
        by: {type: Schema.Types.ObjectId, ref: 'User'},
        note: {type: String},
        at: {type: Date, default: Date.now}
    }],
    createdAt: {type: Date, default: Date.now},
    updatedAt: {type: Date, default: Date.now}
});

SwapSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Swap', SwapSchema);