const bcrypt = require("bcrypt");
const hash = "$2b$10$UUwKIkOWg/pC6wYrs4RHg.3Q0jNGpmMOV3QOwZtmzhXw0oKr1UGsC";
const candidate = "Arijit@123";

bcrypt.compare(candidate, hash).then(result => {
    console.log("Match:", result);
});