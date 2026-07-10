import {
  Box,
  Container,
  Grid,
  Heading,
  Text,
  VStack,
} from "@chakra-ui/react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import BookingForm from "../components/BookingForm.jsx";
import SectionBadge from "../components/SectionBadge.jsx";

export default function BookingPage() {
  return (
    <Box bg="#f8fafc" minH="100vh">
      <Navbar />

      <Container maxW="1180px" py={{ base: 10, md: 16 }}>
        <Grid templateColumns={{ base: "1fr", lg: "0.85fr 1.15fr" }} gap="10">
          <VStack align="flex-start" gap="5" pt={{ base: 0, lg: 8 }}>
            <SectionBadge>Consulting Service Booking</SectionBadge>

            <Heading
              fontSize={{ base: "38px", md: "54px" }}
              lineHeight="1"
              letterSpacing="-0.045em"
              color="gray.950"
            >
              Tell us what you need. We’ll handle the booking flow.
            </Heading>

            <Text color="gray.600" fontSize="lg" lineHeight="1.8">
              This form creates a pending booking. Next phase will connect
              Stripe Checkout, Google Calendar creation and confirmation email
              automation.
            </Text>

            <Box
              mt="4"
              p="5"
              bg="white"
              rounded="26px"
              border="1px solid"
              borderColor="gray.100"
              boxShadow="0 20px 60px rgba(15,23,42,0.08)"
            >
              <Text fontWeight="900" color="gray.950">
                Flow
              </Text>
              <Text mt="2" color="gray.500" lineHeight="1.8">
                User → Booking Form → Stripe Payment → Google Calendar Event →
                Confirmation Email.
              </Text>
            </Box>
          </VStack>

          <BookingForm />
        </Grid>
      </Container>

      <Footer />
    </Box>
  );
}