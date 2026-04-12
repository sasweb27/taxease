"""Tests for ResponseCoordinator — end-to-end pipeline verification."""

import asyncio
import pytest
from response_engine.coordinator import ResponseCoordinator


@pytest.fixture
def coordinator():
    return ResponseCoordinator()


def run(coro):
    """Helper: run an async coroutine synchronously."""
    return asyncio.run(coro)


class TestEndToEnd:
    """End-to-end pipeline tests."""

    def test_greeting(self, coordinator):
        response = run(coordinator.handle_query("user-1", "Hi", {}))
        assert response.text
        assert "cannot" not in response.text.lower()
        assert "can't help" not in response.text.lower()

    def test_pit_calculation(self, coordinator):
        response = run(coordinator.handle_query("user-2", "Tax on R600,000", {}))
        assert response.data is not None
        assert response.data.final_amounts.get("net_tax", 0) > 0
        assert len(response.sources) > 0

    def test_vat_calculation(self, coordinator):
        response = run(coordinator.handle_query("user-3", "VAT on R10,000", {}))
        assert response.data is not None
        assert "VAT" in response.text

    def test_source_code_lookup(self, coordinator):
        response = run(coordinator.handle_query("user-4", "What is source code 3601?", {}))
        assert "3601" in response.text
        assert "Gross Remuneration" in response.text

    def test_faq_deadline(self, coordinator):
        response = run(coordinator.handle_query("user-5", "When is the filing deadline?", {}))
        assert "deadline" in response.text.lower() or "filing" in response.text.lower()

    def test_session_memory_carries_income(self, coordinator):
        sid = "session-mem-1"
        # First turn: greeting
        run(coordinator.handle_query(sid, "Hi", {"session_id": sid}))
        # Second turn: income — should calculate even if context changed
        r2 = run(coordinator.handle_query(sid, "I made R500k", {"session_id": sid}))
        assert "tax" in r2.text.lower()

    def test_never_refuses(self, coordinator):
        response = run(coordinator.handle_query("user-6", "xyzzy gobbledygook", {}))
        assert response.text
        assert "cannot" not in response.text.lower()
        assert "can't help" not in response.text.lower()
        assert "unable" not in response.text.lower()

    def test_transfer_duty(self, coordinator):
        response = run(coordinator.handle_query("user-7", "Transfer duty on R3 million", {}))
        assert response.data is not None
        assert response.data.final_amounts.get("transfer_duty", 0) > 0

    def test_two_pot_faq(self, coordinator):
        response = run(coordinator.handle_query("user-8", "Tell me about two-pot retirement", {}))
        assert "savings" in response.text.lower() or "two" in response.text.lower()

    def test_response_has_sources(self, coordinator):
        response = run(coordinator.handle_query("user-9", "Tax on R800,000 income", {}))
        assert len(response.sources) > 0
        assert any("SARS" in s for s in response.sources)

    def test_cgt_calculation(self, coordinator):
        response = run(coordinator.handle_query("user-10", "CGT on R500,000 gain", {}))
        assert response.data is not None
        assert response.data.type == "cgt"
