import {
  Box,
  Button,
  Field,
  Flex,
  Grid,
  HStack,
  Input,
  NativeSelect,
  Separator,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiPhone,
} from "react-icons/fi";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookingApi, paymentApi } from "../lib/api.js";

const bookingSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
  meetingAgenda: z.string().min(10, "Agenda must be at least 10 characters"),
  meetingDate: z.string().min(1, "Meeting date is required"),
  duration: z.coerce.number().refine((value) => [30, 60, 90].includes(value), {
    message: "Duration must be 30, 60, or 90 minutes",
  }),
  notes: z.string().optional(),
});

const priceByDuration = {
  30: 49900,
  60: 99900,
  90: 149900,
};

const formatINR = (amountInPaise) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);
};

export default function BookingForm() {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      meetingAgenda: "",
      meetingDate: "",
      duration: 60,
      notes: "",
    },
  });

  const selectedDuration = Number(watch("duration") || 60);
  const selectedPrice = priceByDuration[selectedDuration] || 99900;

  const handlePhoneChange = (event) => {
    const onlyDigits = event.target.value.replace(/\D/g, "").slice(0, 10);
    setValue("phone", onlyDigits, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmit = async (values) => {
    try {
      const token = localStorage.getItem("consultpro_access_token");

      if (!token) {
        window.appToast?.error("Please login with Google before booking.");
        return;
      }

      const bookingPayload = {
        ...values,
        phone: `+91${values.phone}`,
        meetingDate: new Date(values.meetingDate).toISOString(),
      };

      const bookingRes = await bookingApi.post("/bookings", bookingPayload);
      const booking = bookingRes.data.data;

      window.appToast?.success("Booking created. Redirecting to Stripe...");

      const paymentRes = await paymentApi.post(
        "/payments/create-checkout-session",
        {
          bookingId: booking._id,
          name: booking.name,
          email: booking.email,
          meetingAgenda: booking.meetingAgenda,
          amount: selectedPrice,
          currency: "inr",
        }
      );

      const checkoutUrl = paymentRes.data.data.checkoutUrl;

      if (!checkoutUrl) {
        window.appToast?.error("Stripe checkout URL not found.");
        return;
      }

      window.location.href = checkoutUrl;
    } catch (error) {
      window.appToast?.error(
        error.message ||
          "Booking/payment failed. Please check backend and payment services."
      );
    }
  };

  return (
    <Box
      bg="white"
      rounded={{ base: "28px", md: "38px" }}
      p={{ base: 5, md: 8 }}
      border="1px solid"
      borderColor="gray.100"
      boxShadow="0 34px 110px rgba(15,23,42,0.11)"
      position="relative"
      overflow="hidden"
    >
      <Box
        position="absolute"
        top="-90px"
        right="-90px"
        w="220px"
        h="220px"
        rounded="full"
        bg="blue.50"
        filter="blur(4px)"
      />

      <VStack align="stretch" gap="7" position="relative">
        <Flex
          justify="space-between"
          align={{ base: "flex-start", md: "center" }}
          direction={{ base: "column", md: "row" }}
          gap="4"
        >
          <Box>
            <HStack color="blue.600" fontWeight="800" fontSize="sm" mb="3">
              <FiCalendar />
              <Text>Consulting Service Booking</Text>
            </HStack>

            <Text
              fontSize={{ base: "2xl", md: "3xl" }}
              fontWeight="950"
              color="gray.950"
              letterSpacing="-0.035em"
            >
              Book your consultation
            </Text>

            <Text mt="2" color="gray.500" lineHeight="1.7">
              Fill in the details, complete Stripe payment, and receive calendar
              plus email confirmation.
            </Text>
          </Box>

          <Box
            px="5"
            py="4"
            rounded="24px"
            bg="gray.50"
            border="1px solid"
            borderColor="gray.100"
            minW={{ base: "100%", md: "190px" }}
          >
            <Text fontSize="xs" color="gray.500" fontWeight="800">
              Consultation Fee
            </Text>
            <Text fontSize="2xl" fontWeight="950" color="gray.950">
              {formatINR(selectedPrice)}
            </Text>
            <Text fontSize="xs" color="gray.500">
              for {selectedDuration} minutes
            </Text>
          </Box>
        </Flex>

        <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap="3">
          <InfoPill icon={<FiCheckCircle />} label="Google verified login" />
          <InfoPill icon={<FiCreditCard />} label="Stripe secure payment" />
          <InfoPill icon={<FiClock />} label="Calendar invite after payment" />
        </Grid>

        <Separator />

        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack align="stretch" gap="5">
            <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="5">
              <Field.Root invalid={Boolean(errors.name)}>
                <Field.Label fontWeight="800">Full Name</Field.Label>
                <Input
                  size="lg"
                  rounded="18px"
                  placeholder="Nishant Gautam"
                  bg="gray.50"
                  borderColor="gray.200"
                  {...register("name")}
                />
                <Field.ErrorText>{errors.name?.message}</Field.ErrorText>
              </Field.Root>

              <Field.Root invalid={Boolean(errors.email)}>
                <Field.Label fontWeight="800">Email Address</Field.Label>
                <Input
                  size="lg"
                  rounded="18px"
                  placeholder="nishant@example.com"
                  bg="gray.50"
                  borderColor="gray.200"
                  {...register("email")}
                />
                <Field.ErrorText>{errors.email?.message}</Field.ErrorText>
              </Field.Root>
            </Grid>

            <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="5">
              <Field.Root invalid={Boolean(errors.phone)}>
                <Field.Label fontWeight="800">Phone Number</Field.Label>
                <HStack
                  gap="0"
                  rounded="18px"
                  overflow="hidden"
                  border="1px solid"
                  borderColor={errors.phone ? "red.500" : "gray.200"}
                  bg="gray.50"
                >
                  <Flex
                    h="48px"
                    px="4"
                    align="center"
                    gap="2"
                    bg="white"
                    borderRight="1px solid"
                    borderColor="gray.200"
                    color="gray.700"
                    fontWeight="900"
                  >
                    <FiPhone />
                    +91
                  </Flex>

                  <Input
                    border="0"
                    rounded="0"
                    bg="transparent"
                    size="lg"
                    placeholder="9876543210"
                    maxLength={10}
                    inputMode="numeric"
                    {...register("phone")}
                    onChange={handlePhoneChange}
                  />
                </HStack>
                <Field.HelperText color="gray.500">
                  Enter exactly 10 digits. Country code +91 is added
                  automatically.
                </Field.HelperText>
                <Field.ErrorText>{errors.phone?.message}</Field.ErrorText>
              </Field.Root>

              <Field.Root invalid={Boolean(errors.duration)}>
                <Field.Label fontWeight="800">Session Duration</Field.Label>
                <NativeSelect.Root size="lg">
                  <NativeSelect.Field
                    rounded="18px"
                    bg="gray.50"
                    borderColor="gray.200"
                    {...register("duration")}
                  >
                    <option value={30}>30 minutes — ₹499</option>
                    <option value={60}>60 minutes — ₹999</option>
                    <option value={90}>90 minutes — ₹1499</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Field.ErrorText>{errors.duration?.message}</Field.ErrorText>
              </Field.Root>
            </Grid>

            <Field.Root invalid={Boolean(errors.meetingDate)}>
              <Field.Label fontWeight="800">
                Preferred Meeting Date & Time
              </Field.Label>
              <Input
                size="lg"
                rounded="18px"
                type="datetime-local"
                bg="gray.50"
                borderColor="gray.200"
                {...register("meetingDate")}
              />
              <Field.ErrorText>{errors.meetingDate?.message}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={Boolean(errors.meetingAgenda)}>
              <Field.Label fontWeight="800">Meeting Agenda</Field.Label>
              <Textarea
                minH="135px"
                rounded="20px"
                bg="gray.50"
                borderColor="gray.200"
                placeholder="Tell us what you want to discuss..."
                {...register("meetingAgenda")}
              />
              <Field.ErrorText>
                {errors.meetingAgenda?.message}
              </Field.ErrorText>
            </Field.Root>

            <Field.Root>
              <Field.Label fontWeight="800">Additional Notes</Field.Label>
              <Textarea
                minH="105px"
                rounded="20px"
                bg="gray.50"
                borderColor="gray.200"
                placeholder="Any links, context, requirements, or expectations..."
                {...register("notes")}
              />
            </Field.Root>

            <Button
              type="submit"
              size="lg"
              bg="blue.600"
              color="white"
              rounded="20px"
              loading={isSubmitting}
              _hover={{ bg: "blue.700", transform: "translateY(-1px)" }}
              transition="all 0.2s ease"
              h="56px"
              fontWeight="900"
            >
              <FiCalendar />
              Book & Pay Securely
              <FiArrowRight />
            </Button>
          </VStack>
        </form>
      </VStack>
    </Box>
  );
}

function InfoPill({ icon, label }) {
  return (
    <HStack
      px="4"
      py="3"
      rounded="18px"
      bg="blue.50"
      color="blue.700"
      border="1px solid"
      borderColor="blue.100"
      fontSize="sm"
      fontWeight="800"
    >
      {icon}
      <Text>{label}</Text>
    </HStack>
  );
}