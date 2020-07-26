import React, { useState } from 'react';
import styled, { css } from 'styled-components';

const SideBarContainer = styled.div`
    width: 20vw;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    padding: 0 16px;
    margin: 0 16px;
    transition: top 0.5s;

    @media screen and (max-width: 414px) {
        position: absolute;
        top: 0px;
        left: 0px;
        background-color: white;
        border-right: 1px solid #000;
        border-bottom: 1px solid #000;
        border-left: 1px solid #000;
    }
    
    ${(props) => props.shrink 
    ? css`
        top: -270px !important;
        width: initial;
        `
    : css`
        width: initial;
        `}
`;

const MenuItem = styled.button`
    font-family: QuickSand;
    font-weight: 100;
    font-size: 1rem;
    border: none;
    width: 100%;
    text-align: right;
    background-color: rgba(0,0,0,0);
    line-height: 2rem;
    ${(props) => props.active && css`
        font-weight: bold;
    `}
`;

const MobileOnlyMenuItem = styled.button`
    font-family: QuickSand;
    font-weight: 100;
    font-size: 1rem;
    border: none;
    width: 100%;
    text-align: right;
    background-color: rgba(0,0,0,0);
    line-height: 2rem;
    ${(props) => props.active && css`
        font-weight: bold;
    `}

    @media screen and (min-width: 414px) {
        display: none;
    }
`;

export const FACTORS_MENU = 'factors';
export const REDIRECTS_MENU = 'redirects';
export const DETAILS_MENU = 'userDetails';
export const LOGOUT_MENU = 'logout';
export const AUTHENTICATOR_MENU = 'authenticator';
export const REQUESTS_MENU = 'requestsMenu';

function ProfileSideBar(props) {
    const [ current, setCurrent ] = useState(DETAILS_MENU);
    const [ isShrinked, setIsShrinked ] = useState(false);

    const handleMenuItemClicked = () => {
        setIsShrinked(true);
    }

    const handleUserDetailsClicked = () => {
        handleMenuItemClicked();
        setCurrent(DETAILS_MENU)
        props.onCurrentClicked(DETAILS_MENU);
    }

    const handleFactorsClicked = () => {
        handleMenuItemClicked();
        setCurrent(FACTORS_MENU)
        props.onCurrentClicked(FACTORS_MENU);
    }
    
    const handleLogoutClicked = () => {
        handleMenuItemClicked();
        setCurrent(LOGOUT_MENU)
        props.onCurrentClicked(LOGOUT_MENU);
    }

    const handleRedirectsClicked = () => {
        handleMenuItemClicked();
        setCurrent(REDIRECTS_MENU);
        props.onCurrentClicked(REDIRECTS_MENU);
    }

    const handleAuthenticatorClicked = () => {
        handleMenuItemClicked();
        setCurrent(AUTHENTICATOR_MENU);
        props.onCurrentClicked(AUTHENTICATOR_MENU);
    }

    const handleRequestsClicked = () => {
        handleMenuItemClicked();
        setCurrent(REQUESTS_MENU);
        props.onCurrentClicked(REQUESTS_MENU);
    }

    return (
        <SideBarContainer shrink={isShrinked}>
            <h2>Manyfactor.io</h2>
            
            <MenuItem
                active={current === DETAILS_MENU || props.current === DETAILS_MENU}
                onClick={handleUserDetailsClicked}
            >
                User Details
            </MenuItem>

            <MenuItem
                active={current === REQUESTS_MENU || props.current === REQUESTS_MENU}
                onClick={handleRequestsClicked}
            >
                2FA Requests
            </MenuItem>

            <MenuItem
                active={current === REDIRECTS_MENU || props.current === REDIRECTS_MENU}
                onClick={handleRedirectsClicked}
            >
                Redirects
            </MenuItem>

            <MenuItem
                active={current === AUTHENTICATOR_MENU || props.current === AUTHENTICATOR_MENU}
                onClick={handleAuthenticatorClicked}
            >
                Cloud Authenticator
            </MenuItem>

            <MenuItem
                active={current === FACTORS_MENU || props.current === FACTORS_MENU}
                onClick={handleFactorsClicked}
            >
                Login Security
            </MenuItem>

            <MenuItem
                active={current === LOGOUT_MENU || props.current === LOGOUT_MENU}
                onClick={handleLogoutClicked}
            >
                Sign Out
            </MenuItem>

            <MobileOnlyMenuItem
                onClick={() => setIsShrinked(!isShrinked)}
            >
                <strong>{ isShrinked ? 'Show Menu' : 'Hide Menu' }</strong>
            </MobileOnlyMenuItem>
        </SideBarContainer>
    );
}

export default ProfileSideBar;
