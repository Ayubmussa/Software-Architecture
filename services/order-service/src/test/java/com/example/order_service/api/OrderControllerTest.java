package com.example.order_service.api;

import com.example.order_service.api.dto.OrderDtos;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private static final String KEY = "X-Internal-Key";
    private static final String KEY_VALUE = "test-internal-key";

    private final ObjectMapper objectMapper = new ObjectMapper();

    private long createOrder() throws Exception {
        String body = "{\"userId\":1,\"items\":[{\"productId\":1,\"quantity\":1,\"unitPrice\":10.00}]}";
        String json = mockMvc.perform(post("/api/orders").header(KEY, KEY_VALUE)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(json).get("id").asLong();
    }

    @Test
    void api_calls_without_the_internal_key_are_refused() throws Exception {
        mockMvc.perform(get("/api/orders")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/orders").header(KEY, "guess")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/orders").header(KEY, KEY_VALUE)).andExpect(status().isOk());
    }

    @Test
    void a_cancelled_order_cannot_be_paid_by_webhook() throws Exception {
        long id = createOrder();
        String intent = mockMvc.perform(post("/api/orders/" + id + "/payment-intent").header(KEY, KEY_VALUE))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String ref = objectMapper.readTree(intent).get("paymentReference").asText();
        mockMvc.perform(patch("/api/orders/" + id).header(KEY, KEY_VALUE)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"CANCELLED\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/orders/" + id + "/payment-webhook").header(KEY, KEY_VALUE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"paymentReference\":\"" + ref + "\",\"status\":\"succeeded\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void a_webhook_with_the_wrong_payment_reference_is_rejected() throws Exception {
        long id = createOrder();
        mockMvc.perform(post("/api/orders/" + id + "/payment-intent").header(KEY, KEY_VALUE)).andExpect(status().isOk());
        mockMvc.perform(post("/api/orders/" + id + "/payment-webhook").header(KEY, KEY_VALUE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"paymentReference\":\"pay_wrong\",\"status\":\"succeeded\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void health_returnsOk() throws Exception {
        mockMvc.perform(get("/health").header("X-Request-Id", "test-request-1"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Request-Id", "test-request-1"))
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.service").value("order-service"));
    }

    @Test
    void createOrder_returnsCreated() throws Exception {
        OrderDtos.OrderItemRequest item = new OrderDtos.OrderItemRequest();
        item.setProductId(1L);
        item.setQuantity(2);
        item.setUnitPrice(BigDecimal.valueOf(9.99));

        OrderDtos.CreateOrderRequest request = new OrderDtos.CreateOrderRequest();
        request.setUserId(1L);
        request.setItems(List.of(item));

        mockMvc.perform(post("/api/orders")
                        .header(KEY, KEY_VALUE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").value(1))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.items.length()").value(1));
    }
}
