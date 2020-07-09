import React, { useState } from 'react';
import styled from 'styled-components';
import OTPInput from 'otp-input-react';
import { useHistory } from 'react-router-dom';

import { AuthController, ChallengeController } from '../../utils/apiProxy';
import { TokenController } from '../../utils/cachedAssets';
import { LargeButton, PaddedContainer, CenteredContainer, Input, ChromelessButton, ErrorMessage } from '../CommonStyles';

const AppHeader = styled.h1`
  font-size: ${props => props.secondary ? '1.4rem' : '2rem'};
  color: ${props => props.secondary ? 'red' : 'black'};
  font-weight: ${props => props.secondary ? 'bold' : 'regular'};
  ${props => props.secondary && `
    font-weight: bold;
    line-height: 1rem;
    background: black;
    width: 100%;
    text-align: center;
    padding: 16px;`}
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;

  > * {
    margin: 8px auto;
  }
`;

function Authentication() {
  const [email, setEmail] = useState('');
  const [sub, setSub] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [enrollmentStep, setEnrollmentStep] = useState(0);
  const [OTP, setOTP] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [canSubmitChallenge, setCanSubmitChallenge] = useState(false);
  const [shouldLogin, setShouldLogin] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const history = useHistory();

  const otpChanged = (input) => {
    setOTP(input);
    checkOtp(input); // TODO: maybe this can be a useEffect...
  }

  const validateOtp = () => {
    setIsLoading(true);
    setLoadingMessage('Validating token...');

    ChallengeController.validate(OTP, email, sub).then(([response, jwtToken]) => {
      // response has a header... can we get it from here?
      if (response === 'success') {
        setIsLoading(false);
        setEnrollmentStep(2);
        setIsSignedIn(true);
        TokenController.storeToken(jwtToken);
      }
    })
    .catch((err) => {
      setIsLoading(false);
      setErrorMessage(err.message);
    });
  }

  const checkOtp = (input) => {
    setCanSubmitChallenge(input && input.length === 6);
  }

  const handleEmailSignin = (e) => {
    e.preventDefault();

    console.log('email', email);

    if (!email || !email.length) {
      setErrorMessage('You must specify an email address.');
      return;
    }

    setIsLoading(true);
    setLoadingMessage('Checking credential...');
    
    AuthController.signIn(email).then((response) => {
      // todo: 
      const { credential } = response;
      
      // TODO: determine preferred factor. For now, we will use email
      const { email, user } = credential;

      setSub(user.id);
      
      if (!email || !user) {
        setIsLoading(false);
        setErrorMessage('No email to be able to challenge against.');
      }

      ChallengeController.newEmail(email, user.id).then((response) => {
        if (response === 'ok') {
          setEnrollmentStep(1);
          setIsLoading(false);
          setLoadingMessage('');
        }
      });
    }).catch((err) => {
      setIsLoading(false);
      setErrorMessage(err.message);
    });
  }

  const renderLoginStep = (currentStep) => {
    switch (currentStep) {
      case 0:
        return (
          <Form onSubmit={handleEmailSignin}>
            <Input type="email" placeholder="your email address" onChange={(e) => setEmail(e.target.value)} />
            
            {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

            <LargeButton type="submit">Next</LargeButton>
          </Form>
        )
      case 1:
        return (
          <CenteredContainer>
            <p>A 6-digit token has been sent to {email}. Check your email, and input the code below.</p>
            
            <Form onSubmit={validateOtp}>
              <OTPInput
                value={OTP}
                onChange={otpChanged}
                autoFocus
                OTPLength={6}
                otpType="number"
                disabled={false}
              />

              { errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

              <LargeButton
                type="button"
                onClick={validateOtp}
                disabled={!canSubmitChallenge}
              >
                Validate
              </LargeButton>
            </Form>
          </CenteredContainer>
        );
      case 2:
        return (
          <CenteredContainer>
            <h2>Looks like you're all good!</h2>
            <p>We should send some instructions here on adding another factor.</p>
            <LargeButton onClick={() => history.push('/me')}>Go to Your Profile</LargeButton>
          </CenteredContainer>
        );        
      default:
        return (<div>What?</div>);
    }
  }

  const renderSignupStep = (currentStep) => {
    switch (currentStep) {
      case 0:
        return (
          <Form onSubmit={handleEmailSubmit}>
            <Input type="text" placeholder="your first name" onChange={(e) => setFirstName(e.target.value)} />
            <Input type="text" placeholder="your last name" onChange={(e) => setLastName(e.target.value)} />
            <Input type="email" placeholder="your email address" onChange={(e) => setEmail(e.target.value)} />
            
            {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

            <LargeButton type="submit">Next</LargeButton>
          </Form>
        );
      case 1:
        return (
          <CenteredContainer>
            <p>A 6-digit token has been sent to {email}. Check your email, and input the code below.</p>
            
            <Form onSubmit={validateOtp}>
              <OTPInput
                value={OTP}
                onChange={otpChanged}
                autoFocus
                OTPLength={6}
                otpType="number"
                disabled={false}
              />

              { errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}
              <LargeButton
                type="button"
                onClick={validateOtp}
                disabled={!canSubmitChallenge}
              >
                Validate
              </LargeButton>
            </Form>
          </CenteredContainer>
        );
      case 2:
        return (
          <CenteredContainer>
            <h2>Looks like you're all good!</h2>
            <p>We should send some instructions here on adding another factor.</p>
            <LargeButton onClick={() => history.push('/me')}>Go to Your Profile</LargeButton>
          </CenteredContainer>
        );
      default:
        return (
          <>Not sure...</>
        );
    }
  }

  const renderLoading = () => {
    return (
      <PaddedContainer>{loadingMessage || 'Loading...'}</PaddedContainer>
    );
  }

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    setLoadingMessage('Getting things ready...');
    setIsLoading(true);

    if (!email) {
      setErrorMessage('You must specify a valid email address');
      setIsLoading(false);
      return;
    }

    // create a user
    AuthController.signUp(email, firstName, lastName).then((signUpResponse) => {
      console.log('signupResponse', signUpResponse);

      const { user } = signUpResponse;
      
      setSub(user.id);

      setErrorMessage();
      setLoadingMessage('Setting up challenge...');

      ChallengeController.newEmail(email, user.id)
        .then((newEmailChallengeResponse) => {
          if (newEmailChallengeResponse === 'ok') {
            setEnrollmentStep(1);
            setLoadingMessage('');
            setIsLoading(false);
          }
        });      
    }).catch((error) => {
      console.error(error);
      setErrorMessage(error);
    });
  }

  return (
    <CenteredContainer>
      <AppHeader>Manyfactor.io</AppHeader>

      <h2>{ shouldLogin ? 'Log In' : 'Sign Up'}</h2>

      {
        shouldLogin ? 
        (
          <div>
            { isLoading ? renderLoading() : renderLoginStep(enrollmentStep)}
          </div>  
        )
        : (
          <div>
            { isLoading ? renderLoading() : renderSignupStep(enrollmentStep) }
          </div>
        )

      }
      
      {
        isSignedIn
        ? null
        : (
            <PaddedContainer>
            { 
              shouldLogin
              ? (<div>Need an account? <ChromelessButton type="button" onClick={() => setShouldLogin(false)}>Create one</ChromelessButton>.</div>)
              : (<div>Already have an account? <ChromelessButton type="button" onClick={() => setShouldLogin(true)}>Login instead</ChromelessButton>.</div>)
            }  
          </PaddedContainer>
        )
      }
      
    </CenteredContainer>
  );
}

export default Authentication;
