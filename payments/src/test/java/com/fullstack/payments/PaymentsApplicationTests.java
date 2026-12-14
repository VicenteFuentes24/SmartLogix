package com.fullstack.payments;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PaymentsApplicationTests {

	@Test
	void applicationClass_isAvailableWithoutStartingSpringContext() {
		// Arrange
		Class<?> applicationClass = PaymentsApplication.class;

		// Act
		String simpleName = applicationClass.getSimpleName();

		// Assert
		assertEquals("PaymentsApplication", simpleName);
	}

}
