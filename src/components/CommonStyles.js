import styled from 'styled-components';

/**
 * A large, primary-action button
 */
export const LargeButton = styled.button`
  border: 1px solid black;
  background-color: white;
  width: 250px;
  padding: 16px;
  font-size: 1.4rem;
`;

/**
 * A smaller button for secondary tasks
 */
export const SmallButton = styled.button`
    border: 1px solid black;
    background-color: white;
    padding: 4px 16px;
    font-size: 0.8rem;
`;

/**
 * A good, multi-purpse centered container with Flex
 */
export const CenteredContainer = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
`;

/**
 * A gray div with code within; like a <pre> but with auto-wrap
 */
export const CodeArea = styled.div`
    background-color: #efefef;
    padding: 16px;
    border: 1px solid #acacac;
    font-family: 'Courier New', Courier, monospace;
    max-width: 40vw;
    word-break: break-all;
`;

/**
 * Padded Container
 */
export const PaddedContainer = styled.div`
  margin: 16px auto;
  padding: 16px;
`;

/**
 * Standard Block Input Container
 */
export const Input = styled.input`
  padding: 16px;
  width: 50vw;
`;

/**
 * Button meant to resemble inline text
 */
export const ChromelessButton = styled.button`
  border: none;
  background-color: rgba(0,0,0,0);
  padding: 0;
  color: #319dfb;
  font-size: 1rem;
`;

/**
 * Block display error message
 */
export const ErrorMessage = styled.div`
margin: 16px;
padding: 16px;
background-color: #770000;
color: white;
`;