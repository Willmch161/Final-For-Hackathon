"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterUserData = void 0;
const filterUserData = (user, allowedFields) => {
    const fieldMap = {
        fullname: user.fullname,
        nik: user.nik,
        birth_date: user.birth_date,
        address: user.address,
        // age_verified: cek apakah umur >= 18
        age_verified: user.birth_date
            ? new Date().getFullYear() - new Date(user.birth_date).getFullYear() >= 18
            : null,
    };
    // Hanya kembalikan field yang ada di allowedFields
    const result = {};
    for (const field of allowedFields) {
        if (fieldMap[field] !== undefined) {
            result[field] = fieldMap[field];
        }
    }
    return result;
};
exports.filterUserData = filterUserData;
