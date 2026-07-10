import { Box, Button, Container, Heading, Text, VStack } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

export default function NotFound() {
  return (
    <Box bg="#f8fafc" minH="100vh">
      <Navbar />

      <Container maxW="760px" py="24">
        <VStack
          bg="white"
          p={{ base: 8, md: 12 }}
          rounded="36px"
          border="1px solid"
          borderColor="gray.100"
          gap="5"
          textAlign="center"
        >
          <Heading color="gray.950">Page not found</Heading>
          <Text color="gray.500">The page you are looking for does not exist.</Text>
          <Button as={Link} to="/" bg="blue.600" color="white" rounded="full">
            Back Home
          </Button>
        </VStack>
      </Container>
    </Box>
  );
}