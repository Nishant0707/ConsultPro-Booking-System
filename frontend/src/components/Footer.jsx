import { Box, Container, Flex, Text } from "@chakra-ui/react";

export default function Footer() {
  return (
    <Box borderTop="1px solid" borderColor="gray.100" bg="white">
      <Container maxW="1180px" py="8">
        <Flex
          justify="space-between"
          align={{ base: "flex-start", md: "center" }}
          direction={{ base: "column", md: "row" }}
          gap="3"
        >
          <Text fontWeight="800" color="gray.900">
            ConsultPro Booking System
          </Text>

          <Text color="gray.500" fontSize="sm">
            Microservice-based booking, payment, calendar and email platform.
          </Text>
        </Flex>
      </Container>
    </Box>
  );
}