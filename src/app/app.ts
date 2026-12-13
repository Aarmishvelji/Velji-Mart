import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatbotComponent } from './chatbot/chatbot';
import { CursorService } from './cursor/cursor.service';
import { TrolleyCursor } from './cursor/trolley-cursor';
import { SettingsService } from './services/settings.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TrolleyCursor, ChatbotComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly cursor = inject(CursorService);
  readonly settings = inject(SettingsService);
}