import { customerRepository } from "../../repositories/customers.repository.js";
import { hashPassword, comparePassword } from "../../lib/hash.js";
import { generateTokens } from "../../lib/jwt.js";
import {
  ConflictError,
  UnauthorizedError,
  BadRequestError,
} from "../../utils/errors.js";

/**
 * Customer Auth Service - Business logic for customer authentication
 */

interface RegisterCustomerInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

interface LoginCustomerInput {
  email: string;
  password: string;
}

export const loginCustomer = async ({
  email,
  password,
}: LoginCustomerInput) => {
  const customer = await customerRepository.findByEmail(email);

  if (!customer) {
    throw new UnauthorizedError("Invalid credentials");
  }

  if (customer.isGuest || !customer.password) {
    throw new BadRequestError(
      "Guest accounts cannot login. Please create an account first."
    );
  }

  if (!(await comparePassword(password, customer.password))) {
    throw new UnauthorizedError("Invalid credentials");
  }

  if (customer.status !== "ACTIVE") {
    throw new UnauthorizedError("Account is not active");
  }
  /* 
    Sanitize Customer Object
    We only return essential profile data to the frontend.
    Sensitive analytics (totalSpent) and internal flags (isGuest) are excluded.
  */
  const sanitizedCustomer = sanitizeCustomer(customer);

  const tokens = generateTokens({
    customerId: customer.id,
    email: customer.email,
    role: customer.role,
    isGuest: customer.isGuest,
    type: "customer",
  });

  return {
    customer: sanitizedCustomer,
    ...tokens,
  };
};

export const registerCustomer = async (input: RegisterCustomerInput) => {
  const exists = await customerRepository.findByEmail(input.email);

  if (exists && !exists.isGuest) {
    throw new ConflictError("Customer with this email already exists");
  }

  const hashedPassword = await hashPassword(input.password);

  // If guest exists, convert to registered
  if (exists && exists.isGuest) {
    const customer = await customerRepository.convertGuestToRegistered(
      input.email,
      hashedPassword
    );

    return {
      customer: sanitizeCustomer(customer),
    };
  }

  // Create new customer
  const customer = await customerRepository.create({
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    password: hashedPassword,
    phone: input.phone || null,
    isGuest: false,
    status: "ACTIVE",
    role: "CUSTOMER",
  });

  return {
    customer: sanitizeCustomer(customer),
  };
};

/**
 * Helper to sanitize customer object for public response
 */
const sanitizeCustomer = (customer: any) => {
  return {
    id: customer.id,
    email: customer.email,
    firstName: customer.firstName,
    lastName: customer.lastName,
    phone: customer.phone,
    avatar: customer.avatar,
  };
};
