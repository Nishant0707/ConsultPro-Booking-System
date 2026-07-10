import { Box, Text } from "@chakra-ui/react";

export default function StatCard({ label, value, helper }) {
  return (
    <Box
      p={{ base: 5, md: 6 }}
      rounded="28px"
      bg="white"
      border="1px solid"
      borderColor="gray.100"
      boxShadow="0 20px 60px rgba(15, 23, 42, 0.08)"
    >
      <Text fontSize="3xl" fontWeight="900" color="gray.950">
        {value}
      </Text>
      <Text mt="2" fontWeight="700" color="gray.800">
        {label}
      </Text>
      <Text mt="1" color="gray.500" fontSize="sm">
        {helper}
      </Text>
    </Box>
  );
}