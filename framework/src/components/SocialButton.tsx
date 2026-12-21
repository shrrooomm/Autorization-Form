import googleIcon from "../../icons/google.svg";
import githubIcon from "../../icons/github.svg";
import appleIcon from "../../icons/apple.svg";

const socialProviders = {
    google: {
        name: "Google",
        icon: googleIcon,
    },
    github: {
        name: "GitHub",
        icon: githubIcon,
    },
    apple: {
        name: "Apple ID",
        icon: appleIcon,
    },
};

interface SocialButtonProps {
    provider: keyof typeof socialProviders;
}

export function SocialButton({ provider }: SocialButtonProps) {
    const { name, icon } = socialProviders[provider];

    return (
        <button type="button" aria-label={`Вход через ${name}`}>
            <img src={icon} alt="" width={20} height={20} />
            {name}
        </button>
    );
}
