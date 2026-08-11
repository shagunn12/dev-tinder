const mongoose = require("mongoose");

const connectDB = async () => {
    await mongoose.connect(
        "mongodb+srv://shagunn0712_db_user:nvLuPBkYeDIcR8hu@namastenode.zcpbej0.mongodb.net/devTinder"
    );
}

module.exports = connectDB;