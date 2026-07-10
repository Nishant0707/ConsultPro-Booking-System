import {
  Box,
  Button,
  Container,
  Flex,
  HStack,
  Text,
} from "@chakra-ui/react";
import { Link, NavLink } from "react-router-dom";
import { FiCalendar, FiLogIn } from "react-icons/fi";
import { bookingApi } from "../lib/api.js";

export default function Navbar() {
  const handleGoogleLogin = async () => {
    try {
      const res = await bookingApi.get("/auth/google");
      const url = res?.data?.data;

      if (!url) {
        window.appToast?.error("Google login URL not found");
        return;
      }

      window.location.href = url;
    } catch (error) {
      window.appToast?.error(error.message || "Google login failed");
    }
  };

  return (
    <Box
      position="sticky"
      top="0"
      zIndex="50"
      bg="rgba(255,255,255,0.86)"
      backdropFilter="blur(18px)"
      borderBottom="1px solid"
      borderColor="gray.100"
    >
      <Container maxW="1180px" py="4">
        <Flex align="center" justify="space-between" gap="6">
          <Link to="/">
            <HStack gap="3">
              <Flex
                w="42px"
                h="42px"
                rounded="16px"
                align="center"
                justify="center"
                bg="blue.600"
                color="white"
                boxShadow="0 16px 36px rgba(37,99,235,0.28)"
              >
                <FiCalendar size={20} />
              </Flex>

              <Box>
                <Text fontWeight="900" color="gray.950" lineHeight="1">
                  ConsultPro
                </Text>
                <Text fontSize="xs" color="gray.500" fontWeight="600">
                  Premium Booking
                </Text>
              </Box>
            </HStack>
          </Link>

          <HStack
            gap="6"
            display={{ base: "none", md: "flex" }}
            color="gray.600"
            fontWeight="700"
            fontSize="sm"
          >
            <NavLink to="/">Home</NavLink>
            <NavLink to="/book">Book</NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
          </HStack>

          <HStack gap="3">
            <Button
              variant="outline"
              rounded="full"
              onClick={handleGoogleLogin}
              display={{ base: "none", sm: "inline-flex" }}
            >
              <FiLogIn />
              Google Login
            </Button>

            <Button
              as={Link}
              to="/book"
              bg="blue.600"
              color="white"
              rounded="full"
              px="6"
              _hover={{ bg: "blue.700" }}
            >
              Book Now
            </Button>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
}