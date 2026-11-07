/**
 * GuardianConsentEmail.tsx — Template transaccional de consentimiento de tutor (COPPA / Fase 4 & 9).
 */
import * as React from "react";
import type { FC, CSSProperties } from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export interface GuardianConsentEmailProps {
  athleteName: string;
  consentUrl: string;
}

export const GuardianConsentEmail: FC<GuardianConsentEmailProps> = ({
  athleteName,
  consentUrl,
}) => {
  return (
    <Html>
      <Head />
      <Preview>Consentimiento de Tutor para {athleteName} — Prisma Patín</Preview>
      <Body style={mainStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Heading style={logoStyle}>Prisma Patín</Heading>
          </Section>
          <Section style={contentStyle}>
            <Heading as="h2" style={titleStyle}>Consentimiento de Tutor</Heading>
            <Text style={textStyle}>
              Hola, hemos recibido una solicitud de registro para <strong>{athleteName}</strong> en
              nuestra plataforma deportiva.
            </Text>
            <Text style={textStyle}>
              Al ser menor de edad, necesitamos tu autorización expresa para activar su cuenta
              y resguardar su información deportiva.
            </Text>
            <Section style={buttonContainer}>
              <Button style={buttonStyle} href={consentUrl}>
                Aprobar Consentimiento
              </Button>
            </Section>
            <Hr style={hrStyle} />
            <Text style={footerStyle}>
              Si no reconoces este correo, ignóralo. El enlace expirará automáticamente en 7 días.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default GuardianConsentEmail;

// Estilos Glide
const mainStyle: CSSProperties = {
  backgroundColor: "#FAFAFA",
  fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  padding: "24px 0",
};

const containerStyle: CSSProperties = {
  backgroundColor: "#FFFFFF",
  borderRadius: "24px",
  border: "1px solid #FCE7F3",
  maxWidth: "560px",
  margin: "0 auto",
  overflow: "hidden",
};

const headerStyle: CSSProperties = {
  backgroundColor: "#FFF1F2",
  padding: "24px",
  textAlign: "center",
};

const logoStyle: CSSProperties = {
  color: "#DB2777",
  fontSize: "24px",
  fontWeight: "bold",
  margin: 0,
};

const contentStyle: CSSProperties = {
  padding: "32px 24px",
};

const titleStyle: CSSProperties = {
  color: "#1F2937",
  fontSize: "20px",
  margin: "0 0 16px 0",
};

const textStyle: CSSProperties = {
  color: "#4B5563",
  fontSize: "15px",
  lineHeight: "24px",
  margin: "0 0 16px 0",
};

const buttonContainer: CSSProperties = {
  textAlign: "center",
  margin: "28px 0",
};

const buttonStyle: CSSProperties = {
  backgroundColor: "#F472B6",
  borderRadius: "9999px",
  color: "#FFFFFF",
  display: "inline-block",
  fontSize: "16px",
  fontWeight: "bold",
  padding: "14px 32px",
  textDecoration: "none",
};

const hrStyle: CSSProperties = {
  borderColor: "#F3F4F6",
  margin: "24px 0",
};

const footerStyle: CSSProperties = {
  color: "#9CA3AF",
  fontSize: "12px",
  lineHeight: "18px",
  margin: 0,
};

