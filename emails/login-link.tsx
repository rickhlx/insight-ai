import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import * as React from 'react'

interface InsightAILoginLinkEmailProps {
  loginLink?: string
}

export const InsightAILoginLinkEmail = ({
  loginLink,
}: InsightAILoginLinkEmailProps) => (
  <Html>
    <Head />
    <Preview>Log in with this login link.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>💡 Insight AI Login Link</Heading>
        <Section style={body}>
          <Text style={paragraph}>
            <Link style={link} href={loginLink}>
              👉 Click here to sign in 👈
            </Link>
          </Text>
          <Text style={paragraph}>
            If you didn't request this, please ignore this email.
          </Text>
        </Section>
        <Text style={paragraph}>
          Best,
          <br />- Ricardo
        </Text>
        <Hr style={hr} />
        <Text style={footer}>
          Insight AI
          <br />
          Made with ❤️ by Ricardo
        </Text>
      </Container>
    </Body>
  </Html>
)

InsightAILoginLinkEmail.PreviewProps = {
  magicLink:
    '{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=magiclink',
} as InsightAILoginLinkEmailProps

export default InsightAILoginLinkEmail

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
}

const container = {
  margin: '0 auto',
  padding: '20px 25px 48px',
  backgroundImage: 'url("/assets/raycast-bg.png")',
  backgroundPosition: 'bottom',
  backgroundRepeat: 'no-repeat, no-repeat',
}

const heading = {
  fontSize: '28px',
  fontWeight: 'bold',
  marginTop: '48px',
}

const body = {
  margin: '24px 0',
}

const paragraph = {
  fontSize: '16px',
  lineHeight: '26px',
}

const link = {
  color: '#FF6363',
}

const hr = {
  borderColor: '#dddddd',
  marginTop: '48px',
}

const footer = {
  color: '#8898aa',
  fontSize: '12px',
  marginLeft: '4px',
}
