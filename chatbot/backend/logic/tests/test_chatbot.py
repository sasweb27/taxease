"""
Tests for the TaxEase Chatbot.

Tests multi-turn conversations, follow-up questions, and complete tax workflows.
"""

import asyncio
import pytest

from ..chatbot import TaxEaseChatbot
from ..conversation.state_manager import ConversationState


# ══════════════════════════════════════════════════════════════════
# Fixtures
# ══════════════════════════════════════════════════════════════════


@pytest.fixture
def chatbot():
    """Create a chatbot instance for testing."""
    return TaxEaseChatbot()


# ══════════════════════════════════════════════════════════════════
# Test Cases
# ══════════════════════════════════════════════════════════════════


@pytest.mark.asyncio
async def test_greeting(chatbot):
    """Test simple greeting interaction."""
    response = await chatbot.chat(
        user_id="test-user",
        message="Hello!",
    )

    assert response.text
    assert "Good" in response.text or "hello" in response.text.lower()
    assert len(response.chips) > 0


@pytest.mark.asyncio
async def test_complete_information_pit(chatbot):
    """Test PIT calculation when all information is provided upfront."""
    response = await chatbot.chat(
        user_id="test-user-1",
        message="Calculate tax on R600,000 income, I'm 45 years old",
    )

    assert response.text
    assert "tax" in response.text.lower()
    assert "600" in response.text or "600,000" in response.text
    # Should include calculation results
    assert "R" in response.text


@pytest.mark.asyncio
async def test_multi_turn_pit_conversation(chatbot):
    """Test multi-turn conversation for PIT calculation."""
    session_id = "test-session-pit"

    # Turn 1: User asks vaguely
    response1 = await chatbot.chat(
        user_id="test-user-2",
        session_id=session_id,
        message="I want to calculate my income tax",
    )

    assert response1.text
    # Should ask for income
    assert "income" in response1.text.lower() or "earn" in response1.text.lower()

    # Turn 2: User provides income
    response2 = await chatbot.chat(
        user_id="test-user-2",
        session_id=session_id,
        message="R500,000 per year",
    )

    assert response2.text
    # Should ask for age or provide calculation
    # (age is optional, so might calculate or ask)

    # Check conversation status
    status = chatbot.get_conversation_status(session_id)
    assert status["exists"]
    assert status["message_count"] >= 4  # 2 user + 2 assistant


@pytest.mark.asyncio
async def test_multi_turn_vat_conversation(chatbot):
    """Test multi-turn conversation for VAT calculation."""
    session_id = "test-session-vat"

    # Turn 1: User asks about VAT
    response1 = await chatbot.chat(
        user_id="test-user-3",
        session_id=session_id,
        message="I need help with VAT",
    )

    assert response1.text
    # Should ask for amount
    assert "amount" in response1.text.lower()

    # Turn 2: User provides amount
    response2 = await chatbot.chat(
        user_id="test-user-3",
        session_id=session_id,
        message="R10,000",
    )

    assert response2.text
    assert "VAT" in response2.text
    # Should show calculation
    assert "R" in response2.text


@pytest.mark.asyncio
async def test_follow_up_questions_pit(chatbot):
    """Test that chatbot asks appropriate follow-up questions."""
    session_id = "test-session-followup"

    # Turn 1: Incomplete information
    response1 = await chatbot.chat(
        user_id="test-user-4",
        session_id=session_id,
        message="Tax calculation please",
    )

    # Should ask for income
    assert "income" in response1.text.lower() or "earn" in response1.text.lower()

    # Turn 2: Provide income
    response2 = await chatbot.chat(
        user_id="test-user-4",
        session_id=session_id,
        message="800000",
    )

    # Should either calculate or ask for age
    assert response2.text
    assert len(response2.text) > 0


@pytest.mark.asyncio
async def test_context_retention(chatbot):
    """Test that chatbot retains context across conversation."""
    session_id = "test-session-context"

    # Turn 1: Provide income
    response1 = await chatbot.chat(
        user_id="test-user-5",
        session_id=session_id,
        message="My income is R450,000",
    )

    # Turn 2: Ask about tax without mentioning income again
    response2 = await chatbot.chat(
        user_id="test-user-5",
        session_id=session_id,
        message="What's my tax?",
    )

    # Should be able to calculate using retained income
    assert response2.text
    # Should show calculation or ask for optional details
    assert "R" in response2.text or "age" in response2.text.lower()


@pytest.mark.asyncio
async def test_cgt_calculation(chatbot):
    """Test Capital Gains Tax calculation."""
    response = await chatbot.chat(
        user_id="test-user-6",
        message="CGT on R500,000 capital gain",
    )

    assert response.text
    assert "capital" in response.text.lower() or "CGT" in response.text
    assert "500" in response.text or "500,000" in response.text


@pytest.mark.asyncio
async def test_transfer_duty(chatbot):
    """Test Transfer Duty calculation."""
    response = await chatbot.chat(
        user_id="test-user-7",
        message="Transfer duty on R2,500,000 property",
    )

    assert response.text
    assert "transfer" in response.text.lower() or "duty" in response.text.lower()
    assert "2,500,000" in response.text or "2.5" in response.text.lower()


@pytest.mark.asyncio
async def test_faq_query(chatbot):
    """Test FAQ/informational query."""
    response = await chatbot.chat(
        user_id="test-user-8",
        message="When is the tax filing deadline?",
    )

    assert response.text
    assert len(response.text) > 50  # Should have substantial content


@pytest.mark.asyncio
async def test_source_code_lookup(chatbot):
    """Test SARS source code lookup."""
    response = await chatbot.chat(
        user_id="test-user-9",
        message="What is source code 3601?",
    )

    assert response.text
    assert "3601" in response.text
    assert "Code" in response.text or "code" in response.text


@pytest.mark.asyncio
async def test_conversation_reset(chatbot):
    """Test conversation reset functionality."""
    session_id = "test-session-reset"

    # Have a conversation
    await chatbot.chat(
        user_id="test-user-10",
        session_id=session_id,
        message="My income is R700,000",
    )

    # Verify conversation exists
    status1 = chatbot.get_conversation_status(session_id)
    assert status1["exists"]

    # Reset
    await chatbot.reset_conversation(session_id)

    # Verify conversation is reset
    status2 = chatbot.get_conversation_status(session_id)
    assert not status2["exists"]


@pytest.mark.asyncio
async def test_multiple_amounts_in_query(chatbot):
    """Test handling queries with multiple amounts."""
    response = await chatbot.chat(
        user_id="test-user-11",
        message="I earn R50,000 per month, so R600,000 annually",
    )

    assert response.text
    # Should pick the annual amount (600,000)
    assert "600" in response.text or "tax" in response.text.lower()


@pytest.mark.asyncio
async def test_vat_direction_detection(chatbot):
    """Test VAT direction detection (add vs remove)."""
    # Test adding VAT
    response1 = await chatbot.chat(
        user_id="test-user-12",
        message="Add VAT to R10,000",
    )

    assert response1.text
    assert "11,500" in response1.text or "11500" in response1.text

    # Test removing VAT
    response2 = await chatbot.chat(
        user_id="test-user-13",
        message="Remove VAT from R11,500",
    )

    assert response2.text
    assert "10,000" in response2.text or "10000" in response2.text


@pytest.mark.asyncio
async def test_corporate_tax(chatbot):
    """Test corporate tax calculation."""
    response = await chatbot.chat(
        user_id="test-user-14",
        message="Corporate tax on R5,000,000 income",
    )

    assert response.text
    assert "corporate" in response.text.lower() or "company" in response.text.lower()
    assert "5,000,000" in response.text or "5M" in response.text.lower()


@pytest.mark.asyncio
async def test_error_handling(chatbot):
    """Test that chatbot handles errors gracefully."""
    # Send nonsensical input
    response = await chatbot.chat(
        user_id="test-user-15",
        message="asdfghjkl qwerty",
    )

    # Should still respond helpfully
    assert response.text
    assert len(response.text) > 0
    # Should offer suggestions
    assert len(response.chips) > 0


# ══════════════════════════════════════════════════════════════════
# Integration Test - Full Workflow
# ══════════════════════════════════════════════════════════════════


@pytest.mark.asyncio
async def test_complete_pit_workflow(chatbot):
    """Test a complete PIT calculation workflow from start to finish."""
    session_id = "test-session-complete"

    # Step 1: Initial vague query
    response1 = await chatbot.chat(
        user_id="test-user-complete",
        session_id=session_id,
        message="Hi, I need help with my taxes",
    )
    assert response1.text

    # Step 2: More specific query
    response2 = await chatbot.chat(
        user_id="test-user-complete",
        session_id=session_id,
        message="I want to know how much income tax I need to pay",
    )
    # Should ask for income
    assert "income" in response2.text.lower() or "earn" in response2.text.lower()

    # Step 3: Provide income
    response3 = await chatbot.chat(
        user_id="test-user-complete",
        session_id=session_id,
        message="R750,000",
    )
    assert response3.text

    # Step 4: If asked for age, provide it
    if "age" in response3.text.lower():
        response4 = await chatbot.chat(
            user_id="test-user-complete",
            session_id=session_id,
            message="I'm 52 years old",
        )
        assert response4.text
        # Should now have calculation
        assert "tax" in response4.text.lower()

    # Verify final conversation state
    status = chatbot.get_conversation_status(session_id)
    assert status["exists"]
    assert status["state"] in ["completed", "ready_to_compute"]


# ══════════════════════════════════════════════════════════════════
# Run Tests
# ══════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    # Run a simple test
    async def main():
        bot = TaxEaseChatbot()

        print("=" * 60)
        print("TaxEase Chatbot Test")
        print("=" * 60)

        # Test 1: Complete information
        print("\n--- Test 1: Complete Information ---")
        response = await bot.chat(
            user_id="demo-user",
            message="Calculate tax on R600,000 income, I'm 45",
        )
        print(f"Response: {response.text[:200]}...")

        # Test 2: Multi-turn
        print("\n--- Test 2: Multi-turn Conversation ---")
        session_id = "demo-session"

        response1 = await bot.chat(
            user_id="demo-user",
            session_id=session_id,
            message="I want to calculate my tax",
        )
        print(f"Bot: {response1.text}")

        response2 = await bot.chat(
            user_id="demo-user",
            session_id=session_id,
            message="R800,000 per year",
        )
        print(f"Bot: {response2.text[:200]}...")

        print("\n" + "=" * 60)
        print("Tests completed!")
        print("=" * 60)

    asyncio.run(main())
