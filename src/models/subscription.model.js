import mongoose , {Schema} from "mongoose"

const subscriptionSchema = new Schema({
    subscriber:{
        type: Schema.type.ObjectId, // one who is subscribing
        ref:"User"
    },
    channel:{
        type:Schema.type.ObjectId, // one whom channel is subscribe
        ref: "User"
    }
},{timestamps:true})

export const Subscription = mongoose.model("Subscription", subscriptionSchema);
