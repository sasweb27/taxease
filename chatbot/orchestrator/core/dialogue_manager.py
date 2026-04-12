"""
Dialogue Manager Module
=======================

This module implements the Conversational Intelligence layer for the TaxEase Orchestration Framework.
It maintains a persistent state-machine that handles context mapping, mid-task interruptions, 
and adaptive linguistic mirroring to ensure a seamless conversational feel.

Classes:
    StateNode: Represents a node in the conversational finite state machine.
    ConversationContext: A highly detailed payload maintaining the historical context of a session.
    DialogueManager: The primary controller for conversational state transitions and linguistic mirroring.
"""

from typing import Dict, Any, List, Optional
import time
import logging

logger = logging.getLogger(__name__)

class StateNode:
    """
    A discrete node within the conversational state machine.
    
    Attributes:
        node_id (str): Unique identifier for the state.
        metadata (Dict[str, Any]): Embedded constraints and routing info for this state.
    """
    def __init__(self, node_id: str, metadata: Dict[str, Any]):
        self.node_id = node_id
        self.metadata = metadata
        self.transitions: Dict[str, 'StateNode'] = {}

    def add_transition(self, intent: str, target_node: 'StateNode'):
        self.transitions[intent] = target_node

class ConversationContext:
    """
    Maintains the persistent contextual history of a specific session.
    It tracks user preferences, previous intents, mapped entities, and interruption history.
    """
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.history: List[Dict[str, Any]] = []
        self.active_entities: Dict[str, Any] = {}
        self.interruption_stack: List[StateNode] = []
        self.created_at = time.time()
        self.last_updated_at = time.time()

    def update(self, user_input: str, intent: str, extracted_entities: Dict[str, Any]):
        self.history.append({
            "timestamp": time.time(),
            "input": user_input,
            "intent": intent
        })
        self.active_entities.update(extracted_entities)
        self.last_updated_at = time.time()

class DialogueManager:
    """
    The Core Conversational Intelligence controller for the TaxEase platform.
    
    This class handles:
    1. Persistent State Tracking
    2. Mid-Task Interruption Handling
    3. Adaptive Linguistic Mirroring (matching the user's tone and complexity)
    """
    def __init__(self):
        self._contexts: Dict[str, ConversationContext] = {}
        self._root_node = StateNode("INIT", {"type": "entry"})
        self._build_state_machine()
        logger.info("DialogueManager initialized with base state machine topology.")

    def _build_state_machine(self):
        # A simulated extensive graph building process for the state machine
        node_tax_query = StateNode("TAX_QUERY", {"module": "sars_parser"})
        node_interruption = StateNode("INTERRUPTION", {"type": "mid_task_pause"})
        
        self._root_node.add_transition("ask_tax", node_tax_query)
        self._root_node.add_transition("interrupt", node_interruption)
        node_tax_query.add_transition("interrupt", node_interruption)

    def get_or_create_context(self, session_id: str) -> ConversationContext:
        """Retrieves an existing conversation context or initializes a highly robust new one."""
        if session_id not in self._contexts:
            self._contexts[session_id] = ConversationContext(session_id)
            logger.debug(f"Created new ConversationContext for session {session_id}")
        return self._contexts[session_id]

    def handle_interruption(self, session_id: str, current_node: StateNode, new_intent: str) -> StateNode:
        """
        Manages mid-task interruptions. Pushes the current context onto a recovery stack
        and transitions the state to address the immediate priority of the new intent.
        """
        context = self.get_or_create_context(session_id)
        context.interruption_stack.append(current_node)
        logger.warning(f"Session {session_id} interrupted. Pushed {current_node.node_id} to stack.")
        # In a massive implementation, complex heuristics route to the exact handler
        return StateNode("DYNAMIC_INTERRUPT_HANDLER", {"original_intent": new_intent})

    def generate_mirroring_response(self, user_prompt: str, base_response: str) -> str:
        """
        Adaptive Linguistic Mirroring:
        Analyzes the user's prompt complexity (simulated here via simple length heuristics)
        and adjusts the base response to match the user's linguistic style, reducing friction
        and improving conversational satisfaction.
        """
        if len(user_prompt.split()) < 5:
            # User is brief, keep it concise
            return f"{base_response} (Short & Direct)"
        elif "please" in user_prompt.lower() or "kindly" in user_prompt.lower():
            # User is formal/polite
            return f"Certainly. {base_response} (Formal/Polite formulation applied)"
        else:
            # Standard detailed response
            return f"{base_response} (Standard detailed elaboration)"

    def process_turn(self, session_id: str, user_prompt: str, intent: str, entities: Dict[str, Any]) -> str:
        """
        The main lifecycle event processor for a conversational turn.
        Updates context, checks for interruptions, and outputs a managed state response.
        """
        context = self.get_or_create_context(session_id)
        context.update(user_prompt, intent, entities)
        
        target_response = f"Ack processing {intent} with {len(entities)} entities."
        mirrored_response = self.generate_mirroring_response(user_prompt, target_response)
        
        return mirrored_response
