import { Box, HStack, Text } from "@chakra-ui/react";

export default function SectionBadge({ children }) {
  return (
    <HStack
      display="inline-flex"
      gap="2"
      px="4"
      py="2"
      border="1px solid"
      borderColor="blue.100"
      bg="blue.50"
      rounded="full"
      color="blue.700"
      fontWeight="700"
      fontSize="sm"
    >
      <Box w="2" h="2" rounded="full" bg="blue.500" />
      <Text>{children}</Text>
    </HStack>
  );
}