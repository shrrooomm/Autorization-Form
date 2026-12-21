interface UserCredentials {
    email: string;
    password: string;
}

export const TEST_USER: UserCredentials = {
    email: "volkov@gmail.com",
    password: "JavaScript123",
};

export const checkCredentials = (email: string, password: string): boolean => {
    return email === TEST_USER.email && password === TEST_USER.password;
};
