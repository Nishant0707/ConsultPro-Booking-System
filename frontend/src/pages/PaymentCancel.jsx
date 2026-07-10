import { Box, Button, Container, Heading, Text, VStack } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export default function PaymentCancel() {
  return (
    <Box bg="#f8fafc" minH="100vh">
      <Navbar />

      <Container maxW="760px" py="20">
        <VStack
          bg="white"
          p={{ base: 8, md: 12 }}
          rounded="36px"
          border="1px solid"
          borderColor="gray.100"
          boxShadow="0 30px 90px rgba(15,23,42,0.10)"
          gap="5"
          textAlign="center"
        >
          <Heading color="gray.950">Payment cancelled</Heading>

          <Text color="gray.500" fontSize="lg">
            Your payment was cancelled. You can try booking again anytime.
          </Text>

          <Button as={Link} to="/book" bg="blue.600" color="white" rounded="full">
            Try Again
          </Button>
        </VStack>
      </Container>

      <Footer />
    </Box>
  );
}