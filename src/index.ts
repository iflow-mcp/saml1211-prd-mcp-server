#!/usr/bin/env node
import 'dotenv/config';

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { configureLogging, logger } from './config/logging.js';
import { registerTools } from './tools/index.js';
import { registerResources } from './resources/index.js';
import { initializeStorage } from './storage/index.js';

/**
 * Main function to initialize and start the PRD Creator MCP server
 */
async function main() {
  try {
    // Configure logging
    configureLogging();
    logger.info('Starting PRD Creator MCP Server...');

    // Initialize storage
    logger.info('Initializing storage...');
    await initializeStorage();

    // Create MCP server
    logger.info('Creating MCP server...');
    const server = new Server(
      {
        name: 'PRD Creator',
        version: '0.1.0',
      },
      {
        capabilities: {
          resources: {},
          tools: {},
        },
      }
    );

    // Register tools and resources
    registerTools(server);
    registerResources(server);

    // Register ListTools handler
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "generate_prd",
          description: "Generate a complete PRD document using AI or template-based generation",
          inputSchema: {
            type: "object",
            properties: {
              productName: { type: "string", description: "The name of the product" },
              productDescription: { type: "string", description: "Description of the product" },
              targetAudience: { type: "string", description: "Description of the target audience" },
              coreFeatures: { type: "array", items: { type: "string" }, description: "Array of core feature descriptions" },
              constraints: { type: "array", items: { type: "string" }, description: "Array of constraints or limitations" },
              templateName: { type: "string", description: "Template name to use (defaults to 'standard')" },
              providerId: { type: "string", description: "Specific AI provider to use (openai, anthropic, gemini, local, template)" },
              additionalContext: { type: "string", description: "Additional context or instructions for the AI provider" },
              providerOptions: { type: "object", description: "Provider-specific options like temperature, maxTokens, etc." }
            },
            required: ["productName", "productDescription", "targetAudience", "coreFeatures"]
          }
        },
        {
          name: "validate_prd",
          description: "Validate a PRD document against best practices",
          inputSchema: {
            type: "object",
            properties: {
              prdContent: { type: "string", description: "The PRD content to validate" },
              validationRules: { type: "array", items: { type: "string" }, description: "Array of validation rule IDs to check" }
            },
            required: ["prdContent"]
          }
        },
        {
          name: "list_validation_rules",
          description: "List all available validation rules",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "list_ai_providers",
          description: "List all available AI providers and their availability status",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "create_template",
          description: "Create a new PRD template",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string", description: "Template name" },
              description: { type: "string", description: "Template description" },
              content: { type: "string", description: "Template content" },
              tags: { type: "array", items: { type: "string" }, description: "Template tags" }
            },
            required: ["name", "content"]
          }
        },
        {
          name: "list_templates",
          description: "List all available templates",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "get_template",
          description: "Get a specific template",
          inputSchema: {
            type: "object",
            properties: {
              idOrName: { type: "string", description: "Template ID or name" }
            },
            required: ["idOrName"]
          }
        },
        {
          name: "update_template",
          description: "Update an existing template",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "Template ID" },
              name: { type: "string", description: "New template name" },
              description: { type: "string", description: "New template description" },
              content: { type: "string", description: "New template content" },
              tags: { type: "array", items: { type: "string" }, description: "New template tags" }
            },
            required: ["id"]
          }
        },
        {
          name: "delete_template",
          description: "Delete a template",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "Template ID" }
            },
            required: ["id"]
          }
        },
        {
          name: "export_templates",
          description: "Export templates to JSON",
          inputSchema: {
            type: "object",
            properties: {
              filePath: { type: "string", description: "File path to export to" }
            },
            required: ["filePath"]
          }
        },
        {
          name: "import_templates",
          description: "Import templates from JSON",
          inputSchema: {
            type: "object",
            properties: {
              filePath: { type: "string", description: "File path to import from" }
            },
            required: ["filePath"]
          }
        },
        {
          name: "list_all_rules",
          description: "List all validation rules",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "add_validation_rule",
          description: "Add a new validation rule",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "Rule ID" },
              name: { type: "string", description: "Rule name" },
              description: { type: "string", description: "Rule description" },
              pattern: { type: "string", description: "Rule pattern" }
            },
            required: ["id", "name", "pattern"]
          }
        },
        {
          name: "update_validation_rule",
          description: "Update an existing validation rule",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "Rule ID" },
              name: { type: "string", description: "New rule name" },
              description: { type: "string", description: "New rule description" },
              pattern: { type: "string", description: "New rule pattern" }
            },
            required: ["id"]
          }
        },
        {
          name: "delete_validation_rule",
          description: "Delete a validation rule",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string", description: "Rule ID" }
            },
            required: ["id"]
          }
        },
        {
          name: "stats",
          description: "Get usage statistics",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "get_provider_config",
          description: "Get current provider configuration",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "update_provider_config",
          description: "Update provider configuration",
          inputSchema: {
            type: "object",
            properties: {
              providerId: { type: "string", description: "Provider ID" },
              apiKey: { type: "string", description: "API key" },
              baseUrl: { type: "string", description: "Base URL" },
              model: { type: "string", description: "Model name" }
            },
            required: ["providerId"]
          }
        },
        {
          name: "render_template",
          description: "Render a template with placeholders",
          inputSchema: {
            type: "object",
            properties: {
              templateName: { type: "string", description: "Template name" },
              variables: { type: "object", description: "Variables to replace" }
            },
            required: ["templateName"]
          }
        },
        {
          name: "health_check",
          description: "Check system health and provider availability",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "get_logs",
          description: "Get recent system logs",
          inputSchema: {
            type: "object",
            properties: {
              limit: { type: "number", description: "Number of log entries to retrieve" }
            }
          }
        }
      ]
    }));

    // Set up error handling
    server.onerror = (error) => {
      logger.error('Server error:', error);
    };

    // STDIO (CLI/local)
    logger.info('Connecting server with STDIO transport...');
    const stdioTransport = new StdioServerTransport();
    await server.connect(stdioTransport);
    logger.info('PRD Creator MCP Server running with STDIO transport');
  } catch (error) {
    logger.error(`Fatal error: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}

// Start the server
main();