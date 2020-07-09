import React, { useState } from 'react';
import styled from 'styled-components';
import OTPInput from 'otp-input-react';
import { AuthController, ChallengeController } from '../../utils/apiProxy';
import { useHistory } from 'react-router-dom';
import { TokenController } from '../../utils/cachedAssets';

const AppBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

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

const PaddedDiv = styled.div`
  margin: 16px auto;
  padding: 16px;
`;

const EmailInput = styled.input`
  padding: 16px;
  width: 50vw;
`;

const NameInput = styled.input`
  padding: 16px;
  width: 50vw;
`;

const NextButton = styled.button`
  border: 1px solid black;
  background-color: white;
  width: 250px;
  padding: 16px;
  font-size: 1.4rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;

  > * {
    margin: 8px auto;
  }
`;

const ChromelessButton = styled.button`
  border: none;
  background-color: rgba(0,0,0,0);
  padding: 0;
  color: #319dfb;
  font-size: 1rem;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const ErrorMessage = styled.div`
  margin: 16px;
  padding: 16px;
  background-color: #770000;
  color: white;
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
            <EmailInput type="email" placeholder="your email address" onChange={(e) => setEmail(e.target.value)} />
            
            {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

            <NextButton type="submit">Next</NextButton>
          </Form>
        )
      case 1:
        return (
          <Container>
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

              <NextButton
                type="button"
                onClick={validateOtp}
                disabled={!canSubmitChallenge}
              >
                Validate
              </NextButton>
            </Form>
          </Container>
        );
      case 2:
        return (
          <Container>
            <h2>Looks like you're all good!</h2>
            <p>We should send some instructions here on adding another factor.</p>
            <NextButton onClick={() => history.push('/me')}>Go to Your Profile</NextButton>
          </Container>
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
            <NameInput type="text" placeholder="your first name" onChange={(e) => setFirstName(e.target.value)} />
            <NameInput type="text" placeholder="your last name" onChange={(e) => setLastName(e.target.value)} />
            <EmailInput type="email" placeholder="your email address" onChange={(e) => setEmail(e.target.value)} />
            
            {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

            <NextButton type="submit">Next</NextButton>
          </Form>
        );
      case 1:
        return (
          <Container>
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
              <NextButton
                type="button"
                onClick={validateOtp}
                disabled={!canSubmitChallenge}
              >
                Validate
              </NextButton>
            </Form>
          </Container>
        );
      case 2:
        return (
          <Container>
            <h2>Looks like you're all good!</h2>
            <p>We should send some instructions here on adding another factor.</p>
            <NextButton onClick={() => history.push('/me')}>Go to Your Profile</NextButton>
          </Container>
        );
      default:
        return (
          <>Not sure...</>
        );
    }
  }

  const renderLoading = () => {
    return (
      <PaddedDiv>{loadingMessage || 'Loading...'}</PaddedDiv>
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
    <AppBody>
      <AppHeader>Manyfactor.io</AppHeader>
      <AppHeader secondary>BETA</AppHeader>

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
            <PaddedDiv>
            { 
              shouldLogin
              ? (<div>Need an account? <ChromelessButton type="button" onClick={() => setShouldLogin(false)}>Create one</ChromelessButton>.</div>)
              : (<div>Already have an account? <ChromelessButton type="button" onClick={() => setShouldLogin(true)}>Login instead</ChromelessButton>.</div>)
            }  
          </PaddedDiv>
        )
      }
      
    </AppBody>
  );
}

export default Authentication;
