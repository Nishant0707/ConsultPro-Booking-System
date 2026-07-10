import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  Container,
  Heading,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const accessToken = searchParams.get("accessToken");
    const name = searchParams.get("name");
    const email = searchParams.get("email");

    if (!accessToken) {
      window.appToast?.error("Login failed. Access token missing.");
      navigate("/", { replace: true });
      return;
    }

    localStorage.setItem("consultpro_access_token", accessToken);

    if (name || email) {
      localStorage.setItem(
        "consultpro_user",
        JSON.stringify({
          name,
          email,
        })
      );
    }

    window.appToast?.success("Google login successful");
    navigate("/dashboard", { replace: true });
  }, [navigate, searchParams]);

  return (
    <Box minH="100vh" bg="#f8fafc">
      <Container maxW="720px" py="24">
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
          <Spinner size="lg" color="blue.600" />
          <Heading color="gray.950">Signing you in</Heading>
          <Text color="gray.500">
            Please wait while we securely complete your Google login.
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}