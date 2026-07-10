import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  Heading,
  HStack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheckCircle, FiCreditCard, FiMail } from "react-icons/fi";
import { motion } from "framer-motion";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import SectionBadge from "../components/SectionBadge.jsx";
import StatCard from "../components/StatCard.jsx";

const MotionBox = motion(Box);

export default function Home() {
  return (
    <Box bg="#f8fafc" minH="100vh">
      <Navbar />

      <Box position="relative" overflow="hidden">
        <Box
          position="absolute"
          top="-140px"
          right="-120px"
          w="420px"
          h="420px"
          rounded="full"
          bg="blue.100"
          filter="blur(20px)"
          opacity="0.75"
        />

        <Container maxW="1180px" py={{ base: 16, md: 24 }}>
          <Grid
            templateColumns={{ base: "1fr", lg: "1.05fr 0.95fr" }}
            gap={{ base: 12, lg: 16 }}
            alignItems="center"
          >
            <MotionBox
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <SectionBadge>Microservice booking platform</SectionBadge>

              <Heading
                mt="6"
                fontSize={{ base: "42px", md: "64px" }}
                lineHeight="0.95"
                letterSpacing="-0.055em"
                color="gray.950"
                fontWeight="950"
              >
                Book consulting calls with payment, calendar and email automation.
              </Heading>

              <Text
                mt="6"
                fontSize={{ base: "lg", md: "xl" }}
                color="gray.600"
                maxW="680px"
                lineHeight="1.8"
              >
                A clean production-grade booking experience powered by React,
                Express microservices, MongoDB, Stripe, Google Calendar and
                Gmail OAuth.
              </Text>

              <HStack mt="8" gap="4" flexWrap="wrap">
                <Button
                  as={Link}
                  to="/book"
                  size="lg"
                  bg="blue.600"
                  color="white"
                  rounded="full"
                  px="8"
                  _hover={{ bg: "blue.700" }}
                >
                  Start Booking
                  <FiArrowRight />
                </Button>

                <Button
                  as={Link}
                  to="/dashboard"
                  size="lg"
                  variant="outline"
                  rounded="full"
                  px="8"
                >
                  View Dashboard
                </Button>
              </HStack>

              <HStack mt="8" gap="5" flexWrap="wrap" color="gray.600">
                {["Google OAuth", "Stripe Checkout", "Calendar Events"].map(
                  (item) => (
                    <HStack key={item} gap="2" fontWeight="700">
                      <FiCheckCircle color="#2563eb" />
                      <Text>{item}</Text>
                    </HStack>
                  )
                )}
              </HStack>
            </MotionBox>

            <MotionBox
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              bg="white"
              rounded="40px"
              p={{ base: 5, md: 7 }}
              border="1px solid"
              borderColor="gray.100"
              boxShadow="0 40px 120px rgba(15,23,42,0.12)"
            >
              <VStack align="stretch" gap="4">
                <FeatureCard
                  icon={<FiCreditCard />}
                  title="Stripe Payment"
                  text="Secure checkout flow after booking creation."
                />
                <FeatureCard
                  icon={<FiCheckCircle />}
                  title="Google Calendar"
                  text="Auto-create calendar events with Google Meet link."
                />
                <FeatureCard
                  icon={<FiMail />}
                  title="Confirmation Email"
                  text="Professional email confirmation after payment success."
                />
              </VStack>
            </MotionBox>
          </Grid>

          <Grid
            mt={{ base: 12, md: 20 }}
            templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }}
            gap="5"
          >
            <StatCard value="3" label="Microservices" helper="Booking, payment, notification" />
            <StatCard value="100%" label="Responsive UI" helper="Desktop, tablet and mobile ready" />
            <StatCard value="OAuth" label="Secure integrations" helper="Google login and Gmail OAuth" />
          </Grid>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
}

function FeatureCard({ icon, title, text }) {
  return (
    <Flex
      gap="4"
      p="5"
      rounded="28px"
      bg="gray.50"
      border="1px solid"
      borderColor="gray.100"
      align="flex-start"
    >
      <Flex
        w="46px"
        h="46px"
        rounded="18px"
        align="center"
        justify="center"
        bg="blue.600"
        color="white"
        fontSize="xl"
        flexShrink="0"
      >
        {icon}
      </Flex>

      <Box>
        <Text fontWeight="900" color="gray.950">
          {title}
        </Text>
        <Text mt="1" color="gray.500" lineHeight="1.7">
          {text}
        </Text>
      </Box>
    </Flex>
  );
}