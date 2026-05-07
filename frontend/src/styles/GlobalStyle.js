import {createGlobalStyle} from 'styled-components'

export const GlobalStyle = createGlobalStyle`
    *{
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        list-style: none;
    }

    *::selection{
        background: rgba(29, 185, 132, 0.2);
        color: inherit;
    }

    html{
        font-size: 91%;
    }

    :root{
        --font-heading: 'Outfit', 'Nunito', system-ui, sans-serif;
        --font-body: 'Nunito', system-ui, sans-serif;
        --primary-color: #f3fffb;
        --primary-color2: rgba(230, 255, 247, 0.76);
        --primary-color3: rgba(215, 239, 230, 0.54);
        --color-green: #52d69a;
        --color-grey: #8ca39b;
        --color-accent: #19b27d;
        --color-delete: #ff6b6b;
        --color-info: #5fbdf7;
        --color-warning: #f59e0b;
        --color-bg: #071210;
        --color-bg-soft: #10201f;
        --color-surface: rgba(11, 27, 25, 0.86);
        --color-surface-strong: rgba(14, 34, 31, 0.94);
        --color-surface-raised: rgba(17, 41, 38, 0.96);
        --color-border: rgba(128, 185, 169, 0.16);
        --color-border-strong: rgba(128, 185, 169, 0.26);
        --color-shadow: rgba(0, 0, 0, 0.34);
        --color-card: rgba(255, 255, 255, 0.04);
        --color-card-strong: rgba(255, 255, 255, 0.06);
        --color-overlay: rgba(255, 255, 255, 0.03);
        --color-input-bg: rgba(0, 0, 0, 0.5);
        --color-option-bg: #f3f7f5;
        --color-option-text: #10201f;
        --color-option-muted: #60756d;
        --gradient-accent: linear-gradient(135deg, #52d69a 0%, #24b47e 48%, #0f8e74 100%);
        --gradient-surface: linear-gradient(180deg, rgba(17, 41, 38, 0.94) 0%, rgba(10, 24, 22, 0.92) 100%);
    }

    body{
        font-family: var(--font-body);
        font-size: clamp(0.76rem, 0.88vw, 0.86rem);
        overflow-x: hidden;
        background: var(--color-bg);
        color: var(--primary-color2);
        transition: background 0.35s ease, color 0.35s ease;
    }

    body[data-theme='dark']{
        --primary-color: #e6fff7;
        --primary-color2: rgba(230, 255, 247, 0.72);
        --primary-color3: rgba(230, 255, 247, 0.46);
        --color-green: #57d18d;
        --color-grey: #8ca39b;
        --color-accent: #19b27d;
        --color-delete: #ff6b6b;
        --color-bg: #091413;
        --color-bg-soft: #10201f;
        --color-surface: rgba(11, 27, 25, 0.86);
        --color-surface-strong: rgba(14, 34, 31, 0.94);
        --color-surface-raised: rgba(17, 41, 38, 0.96);
        --color-border: rgba(128, 185, 169, 0.16);
        --color-border-strong: rgba(128, 185, 169, 0.26);
        --color-shadow: rgba(0, 0, 0, 0.34);
        --color-card: rgba(255, 255, 255, 0.04);
        --color-card-strong: rgba(255, 255, 255, 0.06);
        --color-overlay: rgba(255, 255, 255, 0.03);
        --color-input-bg: rgba(0, 0, 0, 0.5);
        --color-option-bg: #f3f7f5;
        --color-option-text: #10201f;
        --color-option-muted: #60756d;
        --gradient-accent: linear-gradient(135deg, #52d69a 0%, #24b47e 48%, #0f8e74 100%);
        --gradient-surface: linear-gradient(180deg, rgba(17, 41, 38, 0.94) 0%, rgba(10, 24, 22, 0.92) 100%);
    }

    body[data-theme='light']{
        --primary-color: #142320;
        --primary-color2: rgba(20, 35, 32, 0.78);
        --primary-color3: rgba(20, 35, 32, 0.56);
        --color-green: #168c63;
        --color-grey: #6f8b83;
        --color-accent: #128458;
        --color-delete: #d64545;
        --color-info: #1f7eb8;
        --color-warning: #c77700;
        --color-bg: #eef7f3;
        --color-bg-soft: #dfeee7;
        --color-surface: rgba(255, 255, 255, 0.78);
        --color-surface-strong: rgba(255, 255, 255, 0.9);
        --color-surface-raised: rgba(255, 255, 255, 0.96);
        --color-border: rgba(20, 35, 32, 0.12);
        --color-border-strong: rgba(20, 35, 32, 0.18);
        --color-shadow: rgba(34, 74, 62, 0.14);
        --color-card: rgba(255, 255, 255, 0.7);
        --color-card-strong: rgba(255, 255, 255, 0.88);
        --color-overlay: rgba(255, 255, 255, 0.5);
        --color-input-bg: rgba(255, 255, 255, 0.92);
        --color-option-bg: #ffffff;
        --color-option-text: #142320;
        --color-option-muted: #6f8b83;
        --gradient-accent: linear-gradient(135deg, #1aa36f 0%, #168c63 52%, #0f6b63 100%);
        --gradient-surface: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(245, 251, 248, 0.92) 100%);
    }

    h1, h2, h3, h4, h5, h6{
        font-family: var(--font-heading);
        color: var(--primary-color);
    }

    body,
    button,
    input,
    textarea,
    select{
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
    }

    a{
        color: inherit;
        text-decoration: none;
    }

    input, textarea, select, button{
        font: inherit;
    }

    .error{
        color: #ff8f8f;
        animation: shake 0.5s ease-in-out;
        @keyframes shake {
            0%{
                transform: translateX(0);
            }
            25%{
                transform: translateX(10px);
            }
            50%{
                transform: translateX(-10px);
            }
            75%{
                transform: translateX(10px);
            }
            100%{
                transform: translateX(0);
            }
        }
    }

    @media (max-width: 720px){
        html{
            font-size: 94%;
        }
    }
`;
