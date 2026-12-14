package cl.fullstack.shipments;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ShipmentsApplicationTests {

	@Test
	void applicationClass_isAvailableWithoutStartingSpringContext() {
		// Arrange
		Class<?> applicationClass = com.fullstack.shipments.ShipmentsApplication.class;

		// Act
		String simpleName = applicationClass.getSimpleName();

		// Assert
		assertEquals("ShipmentsApplication", simpleName);
	}

}
