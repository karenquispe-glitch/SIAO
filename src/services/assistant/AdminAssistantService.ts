import { AdminContextInfo, AssistantMessageItem } from '../../types/assistant';
import { adminAssistantMockService } from './adminAssistantMockService';

export class AdminAssistantService {
  /**
   * Main entry point for AI Assistant queries.
   * Decoupled interface so it can easily swap out mock calls with Laravel backend API endpoints in the future.
   */
  public static async sendMessage(
    context: AdminContextInfo,
    prompt: string,
    userEmail: string = 'karen.quispe@esam.edu.bo',
    userRole: string = 'administrador'
  ): Promise<AssistantMessageItem> {
    // In current frontend-only mode, delegate to mock service
    return adminAssistantMockService.processQuery(prompt, context, userEmail, userRole);
  }
}
