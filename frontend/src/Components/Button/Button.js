import React from 'react'
import styled from 'styled-components'

function Button({name, icon, onClick, bg, bPad, color, bRad, type = 'button'}) {
    return (
        <ButtonStyled style={{
            background: bg || 'var(--gradient-accent)',
            padding: bPad || '.82rem 1.4rem',
            borderRadius: bRad || '14px',
            color: color || '#071210',
        }} onClick={onClick} type={type}>
            {icon}
            {name}
        </ButtonStyled>
    )
}

const ButtonStyled = styled.button`
    outline: none;
    border: none;
    font-family: inherit;
    font-size: inherit;
    display: flex;
    align-items: center;
    gap: .5rem;
    cursor: pointer;
    transition: all .4s ease-in-out;
    justify-content: center;
    text-align: center;
    width: 100%;
    min-height: 46px;
    font-weight: 800;
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.16);

    i {
        color: inherit;
    }

    &:hover {
        transform: translateY(-1px);
        filter: brightness(1.05);
    }
`;


export default Button
