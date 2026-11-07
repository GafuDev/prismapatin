/**
 * StreakReminderEmail.tsx — Template transaccional de recordatorio de racha deportiva (Fase 9).
 */
import * as React from "react";
import type { FC, CSSProperties } from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export interface StreakReminderEmailProps {
  athleteName: string;
  days: number;
  dashboardUrl: string;
}

export const StreakReminderEmail: FC<StreakReminderEmailProps> = ({
  athleteName,
  days,
  dashboardUrl,
}) => {
  return (
    <Html>
      <Head />
      <Preview>{`¡Mantén tu racha de ${days} días, ${athleteName}!`}</Preview>
      <Body style={mainStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Heading style={logoStyle}>Prisma Patín</Heading>
          </Section>
          <Section style={contentStyle}>
            <Heading as="h2" style={titleStyle}>
              ¡Sigue tu racha, {athleteName}!
            </Heading>
            <Text style={textStyle}>
              {days} días seguidos entrenando. ¡No la rompas hoy!
            </Text>
            <Section style={buttonContainer}>
              <Button style={buttonStyle} href={dashboardUrl}>
                Ver mis misiones
              </Button>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default StreakReminderEmail;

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

