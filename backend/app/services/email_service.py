import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.config import settings
from app.models.order import Order

logger = logging.getLogger(__name__)


def notify_florist_of_new_order(shop_email: str, order: Order) -> None:
    if not settings.emails_enabled:
        logger.info("E-mails desabilitados. Notificação pulada para pedido %s.", order.order_number)
        return
    try:
        _send_new_order_email(shop_email, order)
    except Exception:
        logger.exception("Falha ao enviar e-mail de notificação para %s.", shop_email)


def _send_new_order_email(recipient: str, order: Order) -> None:
    message = _build_new_order_message(recipient, order)
    _deliver_email(recipient, message)


def _build_new_order_message(recipient: str, order: Order) -> MIMEMultipart:
    message = MIMEMultipart("alternative")
    message["Subject"] = f"Novo pedido recebido — #{order.order_number}"
    message["From"] = settings.smtp_user
    message["To"] = recipient

    body = (
        f"Olá! Você recebeu um novo pedido.\n\n"
        f"Pedido: #{order.order_number}\n"
        f"Destinatário: {order.receiver_name}\n"
        f"Data de entrega: {order.delivery_date.strftime('%d/%m/%Y')} às {order.delivery_time.strftime('%H:%M')}\n"
        f"Endereço: {order.delivery_address}\n"
        f"Total: R$ {order.total_amount:.2f}\n\n"
        f"Acesse o painel para ver os detalhes."
    )
    message.attach(MIMEText(body, "plain"))
    return message


def _deliver_email(recipient: str, message: MIMEMultipart) -> None:
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        server.starttls()
        server.login(settings.smtp_user, settings.smtp_password)
        server.sendmail(settings.smtp_user, recipient, message.as_string())
