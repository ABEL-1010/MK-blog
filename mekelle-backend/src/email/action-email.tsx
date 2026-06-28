import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export interface ActionEmailProps {
  title: string;
  intro: string;
  url: string;
  cta: string;
  preview?: string;
}

/**
 * A single, reusable transactional email used for magic-link sign-in, email
 * verification, password reset, and new-article notifications. Written as a
 * React component and rendered to HTML server-side by React Email.
 */
export function ActionEmail({ title, intro, url, cta, preview }: ActionEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview ?? title}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Text style={brand}>MK-blog</Text>
          <Heading style={heading}>{title}</Heading>
          <Text style={text}>{intro}</Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={url} style={button}>
              {cta}
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={muted}>
            If the button doesn&apos;t work, paste this link into your browser:
            <br />
            <Link href={url} style={{ color: '#52525b' }}>
              {url}
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const body: React.CSSProperties = {
  backgroundColor: '#f4f4f5',
  fontFamily: 'Inter, Arial, sans-serif',
  padding: '24px 0',
};
const container: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid #e4e4e7',
  borderRadius: '12px',
  maxWidth: '480px',
  margin: '0 auto',
  padding: '32px',
};
const brand: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#71717a',
  margin: '0 0 16px',
};
const heading: React.CSSProperties = {
  fontSize: '22px',
  fontWeight: 600,
  color: '#18181b',
  margin: '0 0 8px',
};
const text: React.CSSProperties = {
  fontSize: '14px',
  lineHeight: '1.6',
  color: '#52525b',
  margin: '0',
};
const button: React.CSSProperties = {
  backgroundColor: '#18181b',
  color: '#ffffff',
  borderRadius: '9999px',
  padding: '11px 22px',
  fontSize: '14px',
  fontWeight: 600,
  textDecoration: 'none',
};
const hr: React.CSSProperties = { borderColor: '#e4e4e7', margin: '24px 0' };
const muted: React.CSSProperties = {
  fontSize: '12px',
  lineHeight: '1.6',
  color: '#a1a1aa',
  margin: '0',
  wordBreak: 'break-all',
};

export default ActionEmail;
