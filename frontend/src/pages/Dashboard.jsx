import {
  Badge,
  Box,
  Button,
  Container,
  Dialog,
  Flex,
  Grid,
  Heading,
  HStack,
  IconButton,
  Input,
  NativeSelect,
  Portal,
  Separator,
  Spinner,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  FiCalendar,
  FiClock,
  FiCreditCard,
  FiEye,
  FiMail,
  FiMapPin,
  FiPhone,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiUser,
} from "react-icons/fi";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { bookingApi } from "../lib/api.js";

const formatDateTime = (value) => {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getStatusColor = (status) => {
  if (status === "CONFIRMED") return "green";
  if (status === "COMPLETED") return "purple";
  if (status === "CANCELLED") return "red";
  return "orange";
};

const getPaymentColor = (status) => {
  if (status === "PAID") return "green";
  if (status === "FAILED") return "red";
  if (status === "REFUNDED") return "purple";
  return "orange";
};

const safeText = (value) => {
  if (!value) return "Not available";
  if (typeof value === "object") {
    return value?.name || value?.email || value?._id || "Available";
  }
  return value;
};

export default function Dashboard() {
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const res = await bookingApi.get("/bookings?page=1&limit=100");
      return res.data.data;
    },
    retry: false,
    staleTime: 1000 * 30,
  });

  const deleteMutation = useMutation({
    mutationFn: async (bookingId) => {
      await bookingApi.delete(`/bookings/${bookingId}`);
    },
    onSuccess: () => {
      window.appToast?.success("Booking deleted successfully");
      setSelectedBooking(null);
      refetch();
    },
    onError: (err) => {
      window.appToast?.error(err.message || "Failed to delete booking");
    },
  });

  const bookings = data?.bookings || [];

  const filteredBookings = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        !searchText ||
        booking.name?.toLowerCase().includes(searchText) ||
        booking.email?.toLowerCase().includes(searchText) ||
        booking.phone?.toLowerCase().includes(searchText) ||
        booking.meetingAgenda?.toLowerCase().includes(searchText);

      const matchesBookingStatus =
        bookingStatus === "ALL" || booking.bookingStatus === bookingStatus;

      const matchesPaymentStatus =
        paymentStatus === "ALL" || booking.paymentStatus === paymentStatus;

      return matchesSearch && matchesBookingStatus && matchesPaymentStatus;
    });
  }, [bookings, search, bookingStatus, paymentStatus]);

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      paid: bookings.filter((item) => item.paymentStatus === "PAID").length,
      pending: bookings.filter((item) => item.bookingStatus === "PENDING")
        .length,
      confirmed: bookings.filter((item) => item.bookingStatus === "CONFIRMED")
        .length,
    };
  }, [bookings]);

  const handleDelete = (booking) => {
    const confirmed = window.confirm(
      `Delete booking for ${booking.name}? This will soft-delete the booking.`
    );

    if (!confirmed) return;

    deleteMutation.mutate(booking._id);
  };

  return (
    <Box minH="100vh" bg="#f8fafc">
      <Navbar />

      <Container maxW="1240px" py={{ base: 7, md: 10 }}>
        <Box
          bg="linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #2563eb 100%)"
          color="white"
          rounded={{ base: "28px", md: "38px" }}
          p={{ base: 6, md: 9 }}
          mb="6"
          boxShadow="0 34px 90px rgba(29,78,216,0.28)"
          position="relative"
          overflow="hidden"
        >
          <Box
            position="absolute"
            top="-110px"
            right="-80px"
            w="280px"
            h="280px"
            rounded="full"
            bg="whiteAlpha.200"
          />

          <Flex
            justify="space-between"
            align={{ base: "flex-start", lg: "center" }}
            direction={{ base: "column", lg: "row" }}
            gap="6"
            position="relative"
          >
            <Box>
              <HStack color="blue.100" fontWeight="900" mb="3">
                <FiCalendar />
                <Text>ConsultPro Manager</Text>
              </HStack>

              <Heading
                fontSize={{ base: "34px", md: "50px" }}
                letterSpacing="-0.055em"
                lineHeight="1"
              >
                Booking Manager
              </Heading>

              <Text mt="4" color="blue.50" maxW="680px" fontSize="lg">
                Manage consultations in a clean card view. Click any booking to
                open full details in a popup.
              </Text>
            </Box>

            <HStack gap="3" flexWrap="wrap">
              <Button
                onClick={() => refetch()}
                rounded="full"
                bg="whiteAlpha.200"
                color="white"
                border="1px solid"
                borderColor="whiteAlpha.300"
                loading={isFetching}
                _hover={{ bg: "whiteAlpha.300" }}
              >
                <FiRefreshCw />
                Refresh
              </Button>

              <Button
                as={Link}
                to="/book"
                rounded="full"
                bg="white"
                color="blue.700"
                px="6"
                _hover={{ bg: "blue.50" }}
              >
                New Booking
              </Button>
            </HStack>
          </Flex>
        </Box>

        <Grid templateColumns={{ base: "1fr 1fr", lg: "repeat(4, 1fr)" }} gap="4" mb="6">
          <StatCard label="Total" value={stats.total} icon={<FiCalendar />} />
          <StatCard label="Paid" value={stats.paid} icon={<FiCreditCard />} />
          <StatCard label="Pending" value={stats.pending} icon={<FiClock />} />
          <StatCard label="Confirmed" value={stats.confirmed} icon={<FiUser />} />
        </Grid>

        <Box
          bg="white"
          rounded="30px"
          border="1px solid"
          borderColor="gray.100"
          p={{ base: 4, md: 5 }}
          boxShadow="0 20px 60px rgba(15,23,42,0.07)"
          mb="6"
        >
          <Grid templateColumns={{ base: "1fr", md: "1.4fr 0.8fr 0.8fr" }} gap="4">
            <HStack
              px="4"
              rounded="18px"
              bg="gray.50"
              border="1px solid"
              borderColor="gray.200"
              h="50px"
            >
              <FiSearch color="#64748b" />
              <Input
                border="0"
                bg="transparent"
                placeholder="Search name, email, phone, agenda..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                _focus={{ boxShadow: "none" }}
              />
            </HStack>

            <NativeSelect.Root>
              <NativeSelect.Field
                h="50px"
                rounded="18px"
                bg="gray.50"
                borderColor="gray.200"
                value={bookingStatus}
                onChange={(event) => setBookingStatus(event.target.value)}
              >
                <option value="ALL">All Booking Status</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>

            <NativeSelect.Root>
              <NativeSelect.Field
                h="50px"
                rounded="18px"
                bg="gray.50"
                borderColor="gray.200"
                value={paymentStatus}
                onChange={(event) => setPaymentStatus(event.target.value)}
              >
                <option value="ALL">All Payment Status</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="FAILED">Failed</option>
                <option value="REFUNDED">Refunded</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Grid>
        </Box>

        {isLoading ? (
          <Flex
            minH="340px"
            align="center"
            justify="center"
            bg="white"
            rounded="30px"
            border="1px solid"
            borderColor="gray.100"
          >
            <Spinner size="lg" color="blue.600" />
          </Flex>
        ) : isError ? (
          <VStack
            minH="340px"
            justify="center"
            gap="4"
            p="8"
            bg="white"
            rounded="30px"
            border="1px solid"
            borderColor="gray.100"
          >
            <Text fontWeight="900" color="red.500">
              {error?.message || "Failed to load bookings"}
            </Text>
            <Text color="gray.500" textAlign="center">
              Make sure backend is running and you are logged in.
            </Text>
            <Button onClick={refetch}>Retry</Button>
          </VStack>
        ) : filteredBookings.length === 0 ? (
          <VStack
            minH="340px"
            justify="center"
            gap="4"
            p="8"
            bg="white"
            rounded="30px"
            border="1px solid"
            borderColor="gray.100"
          >
            <Text fontWeight="950" color="gray.950" fontSize="xl">
              No bookings found
            </Text>
            <Text color="gray.500" textAlign="center">
              Create a new booking or change search/filter values.
            </Text>
            <Button as={Link} to="/book" bg="blue.600" color="white">
              Create Booking
            </Button>
          </VStack>
        ) : (
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }} gap="5">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onView={() => setSelectedBooking(booking)}
                onDelete={() => handleDelete(booking)}
                deleting={
                  deleteMutation.isPending &&
                  deleteMutation.variables === booking._id
                }
              />
            ))}
          </Grid>
        )}

        <Text mt="5" color="gray.500" fontSize="sm">
          Showing {filteredBookings.length} of {bookings.length} bookings.
        </Text>
      </Container>

      <BookingPopup
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onDelete={handleDelete}
        deleting={deleteMutation.isPending}
      />

      <Footer />
    </Box>
  );
}

function BookingCard({ booking, onView, onDelete, deleting }) {
  return (
    <Box
      bg="white"
      rounded="30px"
      border="1px solid"
      borderColor="gray.100"
      p="5"
      boxShadow="0 22px 60px rgba(15,23,42,0.08)"
      _hover={{
        transform: "translateY(-4px)",
        boxShadow: "0 30px 80px rgba(15,23,42,0.13)",
        borderColor: "blue.200",
      }}
      transition="all 0.2s ease"
    >
      <Flex justify="space-between" align="flex-start" gap="3" mb="4">
        <Box minW="0">
          <Text fontSize="lg" fontWeight="950" color="gray.950" truncate>
            {booking.name}
          </Text>
          <Text color="gray.500" fontSize="sm" truncate>
            {booking.email}
          </Text>
        </Box>

        <VStack align="flex-end" gap="2">
          <Badge colorPalette={getStatusColor(booking.bookingStatus)} rounded="full">
            {booking.bookingStatus}
          </Badge>
          <Badge colorPalette={getPaymentColor(booking.paymentStatus)} rounded="full">
            {booking.paymentStatus}
          </Badge>
        </VStack>
      </Flex>

      <VStack align="stretch" gap="3">
        <InfoLine icon={<FiCalendar />} label="Meeting" value={formatDateTime(booking.meetingDate)} />
        <InfoLine icon={<FiClock />} label="Duration" value={`${booking.duration} minutes`} />
        <InfoLine icon={<FiPhone />} label="Phone" value={booking.phone} />
      </VStack>

      <Box
        mt="4"
        p="4"
        rounded="22px"
        bg="gray.50"
        border="1px solid"
        borderColor="gray.100"
        minH="92px"
      >
        <Text fontSize="xs" color="gray.500" fontWeight="900" mb="1">
          AGENDA
        </Text>
        <Text color="gray.700" fontSize="sm" lineClamp="3">
          {booking.meetingAgenda || "No agenda added"}
        </Text>
      </Box>

      <HStack mt="5" justify="space-between">
        <Button
          rounded="full"
          bg="blue.600"
          color="white"
          onClick={onView}
          _hover={{ bg: "blue.700" }}
        >
          <FiEye />
          View Details
        </Button>

        <IconButton
          aria-label="Delete booking"
          rounded="full"
          variant="outline"
          colorPalette="red"
          loading={deleting}
          onClick={onDelete}
        >
          <FiTrash2 />
        </IconButton>
      </HStack>
    </Box>
  );
}

function BookingPopup({ booking, onClose, onDelete, deleting }) {
  if (!booking) return null;

  return (
    <Dialog.Root
      open={Boolean(booking)}
      onOpenChange={(details) => {
        if (!details.open) onClose();
      }}
      size="xl"
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(8px)" />

        <Dialog.Positioner>
          <Dialog.Content
            maxW="980px"
            maxH="92vh"
            overflowY="auto"
            rounded="34px"
            mx="4"
            bg="white"
          >
            <Dialog.Header
              bg="linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)"
              color="white"
              p={{ base: 5, md: 7 }}
            >
              <Flex
                justify="space-between"
                align={{ base: "flex-start", md: "center" }}
                direction={{ base: "column", md: "row" }}
                gap="4"
                w="100%"
              >
                <Box>
                  <Dialog.Title>
                    <Text fontSize={{ base: "2xl", md: "3xl" }} fontWeight="950">
                      {booking.name}
                    </Text>
                  </Dialog.Title>

                  <Text color="blue.100" mt="1">
                    Full booking, payment, calendar and customer information.
                  </Text>
                </Box>

                <HStack>
                  <Badge colorPalette={getStatusColor(booking.bookingStatus)} rounded="full">
                    {booking.bookingStatus}
                  </Badge>
                  <Badge colorPalette={getPaymentColor(booking.paymentStatus)} rounded="full">
                    {booking.paymentStatus}
                  </Badge>
                </HStack>
              </Flex>
            </Dialog.Header>

            <Dialog.Body p={{ base: 5, md: 7 }}>
              <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap="5">
                <DetailBox title="Client Details" icon={<FiUser />}>
                  <DetailItem label="Name" value={booking.name} />
                  <DetailItem label="Email" value={booking.email} />
                  <DetailItem label="Phone" value={booking.phone} />
                  <DetailItem label="User" value={safeText(booking.user)} />
                </DetailBox>

                <DetailBox title="Meeting Details" icon={<FiCalendar />}>
                  <DetailItem label="Meeting Date" value={formatDateTime(booking.meetingDate)} />
                  <DetailItem label="Duration" value={`${booking.duration} minutes`} />
                  <DetailItem label="Booking Status" value={booking.bookingStatus} />
                  <DetailItem label="Created At" value={formatDateTime(booking.createdAt)} />
                </DetailBox>

                <DetailBox title="Payment Details" icon={<FiCreditCard />}>
                  <DetailItem label="Payment Status" value={booking.paymentStatus} />
                  <DetailItem label="Stripe Session ID" value={booking.stripeSessionId || "Not available"} />
                  <DetailItem label="Payment Intent ID" value={booking.paymentIntentId || "Not available"} />
                  <DetailItem label="Updated At" value={formatDateTime(booking.updatedAt)} />
                </DetailBox>

                <DetailBox title="Calendar / Meeting Link" icon={<FiMapPin />}>
                  <DetailItem label="Calendar Event ID" value={booking.calendarEventId || "Not created"} />
                  <DetailItem
                    label="Meeting Link"
                    value={
                      booking.meetingLink ? (
                        <a href={booking.meetingLink} target="_blank" rel="noreferrer">
                          {booking.meetingLink}
                        </a>
                      ) : (
                        "Not available"
                      )
                    }
                  />
                  <DetailItem label="Deleted" value={booking.isDeleted ? "Yes" : "No"} />
                  <DetailItem
                    label="Deleted At"
                    value={booking.deletedAt ? formatDateTime(booking.deletedAt) : "Not deleted"}
                  />
                </DetailBox>
              </Grid>

              <Separator my="6" />

              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="5">
                <Box>
                  <Text fontWeight="950" mb="2" color="gray.950">
                    Meeting Agenda
                  </Text>
                  <Textarea
                    value={booking.meetingAgenda || "No agenda added"}
                    readOnly
                    minH="135px"
                    rounded="22px"
                    bg="gray.50"
                    borderColor="gray.200"
                  />
                </Box>

                <Box>
                  <Text fontWeight="950" mb="2" color="gray.950">
                    Additional Notes
                  </Text>
                  <Textarea
                    value={booking.notes || "No additional notes"}
                    readOnly
                    minH="135px"
                    rounded="22px"
                    bg="gray.50"
                    borderColor="gray.200"
                  />
                </Box>
              </Grid>

              <Box
                mt="5"
                p="4"
                rounded="22px"
                bg="gray.50"
                border="1px solid"
                borderColor="gray.100"
              >
                <Text fontSize="xs" fontWeight="950" color="gray.500" mb="2">
                  BOOKING ID
                </Text>
                <Text fontSize="sm" color="gray.800" wordBreak="break-all" fontWeight="800">
                  {booking._id}
                </Text>
              </Box>
            </Dialog.Body>

            <Dialog.Footer
              p={{ base: 5, md: 6 }}
              borderTop="1px solid"
              borderColor="gray.100"
              bg="gray.50"
            >
              <Button variant="outline" rounded="full" onClick={onClose}>
                Close
              </Button>

              <Button
                colorPalette="red"
                rounded="full"
                loading={deleting}
                onClick={() => onDelete(booking)}
              >
                <FiTrash2 />
                Delete Booking
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <Box
      bg="white"
      rounded="26px"
      p={{ base: 4, md: 5 }}
      border="1px solid"
      borderColor="gray.100"
      boxShadow="0 16px 45px rgba(15,23,42,0.06)"
    >
      <Flex justify="space-between" align="center">
        <Box>
          <Text color="gray.500" fontWeight="900" fontSize="sm">
            {label}
          </Text>
          <Text mt="1" color="gray.950" fontSize="3xl" fontWeight="950">
            {value}
          </Text>
        </Box>

        <Flex
          w="46px"
          h="46px"
          rounded="18px"
          bg="blue.50"
          color="blue.600"
          align="center"
          justify="center"
          fontSize="xl"
        >
          {icon}
        </Flex>
      </Flex>
    </Box>
  );
}

function InfoLine({ icon, label, value }) {
  return (
    <HStack justify="space-between" gap="3">
      <HStack color="gray.500" fontSize="sm">
        {icon}
        <Text fontWeight="800">{label}</Text>
      </HStack>
      <Text color="gray.900" fontWeight="850" fontSize="sm" textAlign="right">
        {value}
      </Text>
    </HStack>
  );
}

function DetailBox({ title, icon, children }) {
  return (
    <Box
      rounded="26px"
      border="1px solid"
      borderColor="gray.100"
      bg="white"
      p="5"
      boxShadow="0 14px 40px rgba(15,23,42,0.05)"
    >
      <HStack mb="4" color="blue.600" fontWeight="950">
        {icon}
        <Text>{title}</Text>
      </HStack>

      <VStack align="stretch" gap="3">
        {children}
      </VStack>
    </Box>
  );
}

function DetailItem({ label, value }) {
  return (
    <Box>
      <Text
        fontSize="xs"
        color="gray.500"
        fontWeight="950"
        textTransform="uppercase"
      >
        {label}
      </Text>

      <Text mt="1" color="gray.900" fontWeight="750" wordBreak="break-word">
        {value}
      </Text>
    </Box>
  );
}