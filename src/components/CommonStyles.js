import styled from 'styled-components';

/**
 * A large, primary-action button
 */
export const NextButton = styled.button`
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